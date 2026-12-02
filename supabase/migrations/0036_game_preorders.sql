-- Pixset Studio: 0036 — Предзаказ игр в магазине.
--
-- Расширяет каталог игр и заказы поддержкой предзаказов:
--   - public.games: is_preorder (флаг предзаказа), preorder_bonus_ru/en (бонус);
--   - ограничение games_sale_mode_chk: игра не может быть одновременно в «Анонсе»
--     и в «Предзаказе» (для предзаказа цена обязательна, для анонса — скрыта);
--   - срок выхода для предзаказа переиспользует поля announcement_mode /
--     announcement_quarter / announcement_year / announcement_date;
--   - public.orders: флаг is_preorder, фиксирующий что заказ был предзаказом;
--   - public.create_order: запрещает покупку анонсированных игр (game_not_released),
--     разрешает предзаказ с полной поддержкой ЮKassa, кошелька, баллов, промокодов
--     и распродаж;
--   - public.admin_game_save: принимает параметры предзаказа.
--
-- Применить: Supabase → SQL Editor → выполнить целиком (после 0035).

-- ── 1. Поля предзаказа в каталоге игр ────────────────────────────────────────
alter table public.games
  add column if not exists is_preorder       boolean not null default false,
  add column if not exists preorder_bonus_ru text,
  add column if not exists preorder_bonus_en text;

alter table public.games
  drop constraint if exists games_sale_mode_chk,
  add constraint games_sale_mode_chk
    check (not (is_announcement and is_preorder));

-- ── 2. Метка предзаказа в заказах ────────────────────────────────────────────
alter table public.orders
  add column if not exists is_preorder boolean not null default false;

-- ── 3. create_order: блокируем анонс, разрешаем предзаказ ────────────────────
create or replace function public.create_order(
  p_game_slug text,
  p_promo text default null,
  p_use_points boolean default false
)
returns uuid
language plpgsql
security definer
set search_path to 'public'
as $$
declare
  v_user        uuid := auth.uid();
  v_currency    text;
  v_game        public.games%rowtype;
  v_full        integer;
  v_amount      integer;
  v_code        text := null;
  v_reason      text;
  v_rec         public.promo_codes;
  v_sale        uuid := null;
  v_sale_p      integer;
  v_promo_p     integer;
  v_points_bal  integer;
  v_points_use  integer := 0;
  v_id          uuid;
  v_has_pending boolean;
  v_old_points  integer;
  v_old_amount  integer;
  v_old_ref     text;
  v_delta       integer;
  v_stale       uuid;
  v_is_preorder boolean := false;
begin
  perform public.assert_not_banned();
  if v_user is null then raise exception 'not_authenticated'; end if;

  perform pg_advisory_xact_lock(hashtextextended('order:' || v_user::text || ':' || p_game_slug, 0));

  select currency into v_currency from public.profiles where id = v_user;
  v_currency := coalesce(v_currency, 'USD');

  select * into v_game from public.games where slug = p_game_slug and is_published;
  if not found then raise exception 'game_not_found'; end if;

  -- Игра в режиме «Анонс» видна в магазине без цены и купить её нельзя.
  if coalesce(v_game.is_announcement, false) then
    raise exception 'game_not_released';
  end if;

  v_is_preorder := coalesce(v_game.is_preorder, false);

  if exists (select 1 from public.licenses
              where user_id = v_user and game_slug = p_game_slug and revoked_at is null
                and (expires_at is null or expires_at > now())) then
    raise exception 'already_owned';
  end if;

  if exists (select 1 from public.orders
              where user_id = v_user and game_slug = p_game_slug and kind = 'purchase'
                and status = 'paid' and handled_at is null) then
    raise exception 'Оплата за эту игру уже прошла и ждёт подтверждения. Платить ещё раз не нужно — если игра не откроется в течение часа, напишите в поддержку.';
  end if;

  for v_stale in
    select id from public.orders
     where user_id = v_user and game_slug = p_game_slug and kind = 'purchase'
       and status = 'pending' and created_at < now() - interval '24 hours'
  loop
    perform public._close_pending_order(v_stale, 'заказ устарел — баллы вернулись');
  end loop;

  v_full := case when v_currency = 'RUB' then v_game.price_rub else v_game.price_usd end;
  if v_full is null then raise exception 'price_not_set'; end if;
  v_amount := v_full;

  select sb.sale_id, sb.price into v_sale, v_sale_p
    from public._sale_best(p_game_slug, v_currency, v_full) sb;
  if v_sale is not null then v_amount := v_sale_p; end if;

  if p_promo is not null and btrim(p_promo) <> '' then
    select c.reason, c.rec into v_reason, v_rec
      from public._promo_check(p_promo, p_game_slug, v_user) as c;
    if v_reason is null and v_rec.kind = 'discount' then
      v_promo_p := public._promo_apply(v_rec, v_full);
      if v_promo_p < v_amount then
        v_amount := v_promo_p;
        v_code   := v_rec.code;
        v_sale   := null;
      end if;
    end if;
  end if;

  select id, points_used, amount, provider_ref
    into v_id, v_old_points, v_old_amount, v_old_ref
    from public.orders
   where user_id = v_user and game_slug = p_game_slug and kind = 'purchase' and status = 'pending'
   order by created_at desc limit 1;
  v_has_pending := found;

  select coalesce(balance, 0) into v_points_bal from public.points where user_id = v_user;
  v_points_bal := coalesce(v_points_bal, 0) + case when v_has_pending then coalesce(v_old_points, 0) else 0 end;

  if p_use_points and v_points_bal > 0 then
    v_points_use := least(v_points_bal, greatest(0, v_amount - 100));
  end if;
  v_amount := v_amount - v_points_use;

  if v_has_pending then
    if v_old_ref is not null then
      if v_amount = v_old_amount and v_points_use = coalesce(v_old_points, 0) then
        return v_id;
      end if;
      raise exception 'У вас уже открыт платёж за эту игру на другую сумму. Завершите его или дождитесь, пока он будет отменён, — потом можно оформить заново.';
    end if;

    v_delta := v_points_use - coalesce(v_old_points, 0);
    if v_delta <> 0 then
      update public.points set balance = balance - v_delta, updated_at = now() where user_id = v_user;
    end if;
    update public.orders
       set amount = v_amount, amount_full = v_full, promo_code = v_code, sale_id = v_sale,
           currency = v_currency, provider = 'yookassa', points_used = v_points_use,
           is_preorder = v_is_preorder
     where id = v_id;
    return v_id;
  end if;

  if v_points_use > 0 then
    update public.points set balance = balance - v_points_use, updated_at = now() where user_id = v_user;
  end if;

  insert into public.orders
    (user_id, game_slug, kind, provider, amount, amount_full, currency, status, promo_code, sale_id, points_used, is_preorder)
  values
    (v_user, p_game_slug, 'purchase', 'yookassa', v_amount, v_full, v_currency, 'pending', v_code, v_sale, v_points_use, v_is_preorder)
  returning id into v_id;

  return v_id;
end;
$$;

-- ── 4. Обновление admin_game_save с поддержкой предзаказа ────────────────────
-- Удаляем прежнюю 18-аргументную сигнатуру из 0035, чтобы PostgREST не путался
-- между двумя перегрузками.
drop function if exists public.admin_game_save(
  text, text, text, text, text, text, text, integer, integer,
  boolean, boolean, text, smallint, integer, date, jsonb, jsonb, integer
);

create or replace function public.admin_game_save(
  p_slug                 text,
  p_title                text,
  p_tagline              text default null,
  p_tagline_en           text default null,
  p_icon_url             text default null,
  p_cover_url            text default null,
  p_page_url             text default null,
  p_price_rub            integer default null,
  p_price_usd            integer default null,
  p_is_published         boolean default true,
  p_is_announcement      boolean default false,
  p_announcement_mode    text default 'soon',
  p_announcement_quarter smallint default 1,
  p_announcement_year    integer default 2026,
  p_announcement_date    date default null,
  p_features_ru          jsonb default '[]'::jsonb,
  p_features_en          jsonb default '[]'::jsonb,
  p_sort_order           integer default 0,
  p_is_preorder          boolean default false,
  p_preorder_bonus_ru    text default null,
  p_preorder_bonus_en    text default null
)
returns public.games
language plpgsql
security definer
set search_path = public
as $$
declare
  v_slug        text := lower(trim(coalesce(p_slug, '')));
  v_is_ann      boolean := coalesce(p_is_announcement, false);
  v_is_preorder boolean := case when coalesce(p_is_announcement, false) then false else coalesce(p_is_preorder, false) end;
  v_row         public.games;
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  if v_slug !~ '^[a-z0-9][a-z0-9-]{1,47}$' then
    raise exception 'invalid slug';
  end if;
  if trim(coalesce(p_title, '')) = '' then
    raise exception 'title required';
  end if;

  insert into public.games (
    slug, title, tagline, tagline_en, icon_url, cover_url, page_url,
    price_rub, price_usd, is_published, is_announcement, is_preorder,
    preorder_bonus_ru, preorder_bonus_en,
    announcement_mode, announcement_quarter, announcement_year, announcement_date,
    features_ru, features_en, sort_order
  ) values (
    v_slug,
    trim(p_title),
    nullif(trim(coalesce(p_tagline, '')), ''),
    nullif(trim(coalesce(p_tagline_en, '')), ''),
    nullif(trim(coalesce(p_icon_url, '')), ''),
    nullif(trim(coalesce(p_cover_url, '')), ''),
    nullif(trim(coalesce(p_page_url, '')), ''),
    p_price_rub,
    p_price_usd,
    coalesce(p_is_published, true),
    v_is_ann,
    v_is_preorder,
    case when v_is_preorder then nullif(trim(coalesce(p_preorder_bonus_ru, '')), '') else null end,
    case when v_is_preorder then nullif(trim(coalesce(p_preorder_bonus_en, '')), '') else null end,
    coalesce(nullif(p_announcement_mode, ''), 'soon'),
    coalesce(p_announcement_quarter, 1),
    coalesce(p_announcement_year, 2026),
    p_announcement_date,
    coalesce(p_features_ru, '[]'::jsonb),
    coalesce(p_features_en, '[]'::jsonb),
    coalesce(p_sort_order, 0)
  )
  on conflict (slug) do update set
    title                = excluded.title,
    tagline              = excluded.tagline,
    tagline_en           = excluded.tagline_en,
    icon_url             = excluded.icon_url,
    cover_url            = excluded.cover_url,
    page_url             = excluded.page_url,
    price_rub            = excluded.price_rub,
    price_usd            = excluded.price_usd,
    is_published         = excluded.is_published,
    is_announcement      = excluded.is_announcement,
    is_preorder          = excluded.is_preorder,
    preorder_bonus_ru    = excluded.preorder_bonus_ru,
    preorder_bonus_en    = excluded.preorder_bonus_en,
    announcement_mode    = excluded.announcement_mode,
    announcement_quarter = excluded.announcement_quarter,
    announcement_year    = excluded.announcement_year,
    announcement_date    = excluded.announcement_date,
    features_ru          = excluded.features_ru,
    features_en          = excluded.features_en,
    sort_order           = excluded.sort_order
  returning * into v_row;

  return v_row;
end;
$$;

revoke execute on function public.admin_game_save(
  text, text, text, text, text, text, text, integer, integer,
  boolean, boolean, text, smallint, integer, date, jsonb, jsonb, integer,
  boolean, text, text
) from public, anon;

grant execute on function public.admin_game_save(
  text, text, text, text, text, text, text, integer, integer,
  boolean, boolean, text, smallint, integer, date, jsonb, jsonb, integer,
  boolean, text, text
) to authenticated;
