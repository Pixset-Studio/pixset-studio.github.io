-- Pixset Studio: 0038 — Диапазоны дат/кварталов, промокоды со множеством наград и Вики CMS.
--
-- Расширяет базу следующими возможностями:
--   1. Игры (`public.games`):
--        - режимы сроков выхода `quarter_range` (диапазон кварталов) и `date_range`
--          (диапазон дат) в дополнение к `soon`, `quarter`, `date`;
--        - поля `announcement_quarter_end`, `announcement_year_end`, `announcement_date_end`;
--        - обновлённая `admin_game_save` с проверкой корректности диапазонов.
--   2. Промокоды (`public.promo_codes`, `promo_preview`, `promo_redeem`, `create_order`):
--        - поле `rewards jsonb` для произвольного числа наград в одном промокоде:
--          лицензии на игры (навсегда или на N дней), скидки (% или сумма),
--          пополнение кошелька (₽ / $), бонусные баллы и бейджи;
--        - полная обратная совместимость с прежними однокомпонентными кодами;
--        - вид транзакции `'promo'` в `wallet_transactions` и `points_transactions`.
--   3. Единая Вики CMS (`public.wiki_articles`):
--        - хранит статьи и переопределения разделов вики для:
--            * основного сайта (`/wikipedia/`, scope = 'studio'),
--            * Byte Blaster (`/byte-blaster/wiki/`, scope = 'byte-blaster'),
--            * Hearthhold (`/Hearthhold/wiki/`, scope = 'hearthhold'),
--            * всех будущих игр (`/wikipedia/?scope=<game_slug>`).
--        - безопасные `admin_wiki_*` RPC (проверка `public.is_admin()`).
--
-- Применить: Supabase -> SQL Editor -> выполнить целиком (после 0037).

-- ════════════════════════════════════════════════════════════════════════════
--  1. ДИАПАЗОНЫ КВАРТАЛОВ И ДАТ ВЫХОДА ДЛЯ ИГР
-- ════════════════════════════════════════════════════════════════════════════
alter table public.games
  add column if not exists announcement_quarter_end smallint,
  add column if not exists announcement_year_end    integer,
  add column if not exists announcement_date_end    date;

alter table public.games
  drop constraint if exists games_announcement_mode_chk,
  add constraint games_announcement_mode_chk
    check (announcement_mode in ('soon', 'quarter', 'quarter_range', 'date', 'date_range')),
  drop constraint if exists games_announcement_quarter_end_chk,
  add constraint games_announcement_quarter_end_chk
    check (announcement_quarter_end is null or announcement_quarter_end between 1 and 4);

drop function if exists public.admin_game_save(
  text, text, text, text, text, text, text, integer, integer,
  boolean, boolean, text, smallint, integer, date, jsonb, jsonb, integer,
  boolean, text, text
);

drop function if exists public.admin_game_save(
  text, text, text, text, text, text, text, integer, integer,
  boolean, boolean, text, smallint, integer, date, jsonb, jsonb, integer,
  boolean, text, text, smallint, integer, date
);

create or replace function public.admin_game_save(
  p_slug                     text,
  p_title                    text,
  p_tagline                  text default null,
  p_tagline_en               text default null,
  p_icon_url                 text default null,
  p_cover_url                text default null,
  p_page_url                 text default null,
  p_price_rub                integer default null,
  p_price_usd                integer default null,
  p_is_published             boolean default true,
  p_is_announcement          boolean default false,
  p_announcement_mode        text default 'soon',
  p_announcement_quarter     smallint default 1,
  p_announcement_year        integer default 2026,
  p_announcement_date        date default null,
  p_features_ru              jsonb default '[]'::jsonb,
  p_features_en              jsonb default '[]'::jsonb,
  p_sort_order               integer default 0,
  p_is_preorder              boolean default false,
  p_preorder_bonus_ru        text default null,
  p_preorder_bonus_en        text default null,
  p_announcement_quarter_end smallint default null,
  p_announcement_year_end    integer default null,
  p_announcement_date_end    date default null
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
  v_mode        text := coalesce(nullif(trim(coalesce(p_announcement_mode, '')), ''), 'soon');
  v_q1          smallint := coalesce(p_announcement_quarter, 1);
  v_y1          integer  := coalesce(p_announcement_year, 2026);
  v_q2          smallint := p_announcement_quarter_end;
  v_y2          integer  := p_announcement_year_end;
  v_d1          date     := p_announcement_date;
  v_d2          date     := p_announcement_date_end;
  v_row         public.games;
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  if v_slug !~ '^[a-z0-9][a-z0-9-]{1,47}$' then
    raise exception 'invalid slug';
  end if;
  if trim(coalesce(p_title, '')) = '' then
    raise exception 'title required';
  end if;
  if v_mode not in ('soon', 'quarter', 'quarter_range', 'date', 'date_range') then
    raise exception 'invalid_release_mode';
  end if;

  if v_mode = 'quarter_range' then
    v_q2 := coalesce(v_q2, v_q1);
    v_y2 := coalesce(v_y2, v_y1);
    if (v_y2 * 4 + v_q2) < (v_y1 * 4 + v_q1) then
      raise exception 'invalid_quarter_range';
    end if;
  else
    v_q2 := null;
    v_y2 := null;
  end if;

  if v_mode = 'date_range' then
    if v_d1 is null or v_d2 is null then
      raise exception 'date_range_required';
    end if;
    if v_d2 < v_d1 then
      raise exception 'invalid_date_range';
    end if;
  else
    v_d2 := null;
  end if;

  insert into public.games (
    slug, title, tagline, tagline_en, icon_url, cover_url, page_url,
    price_rub, price_usd, is_published, is_announcement, is_preorder,
    preorder_bonus_ru, preorder_bonus_en,
    announcement_mode, announcement_quarter, announcement_year, announcement_date,
    announcement_quarter_end, announcement_year_end, announcement_date_end,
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
    v_mode,
    v_q1,
    v_y1,
    v_d1,
    v_q2,
    v_y2,
    v_d2,
    coalesce(p_features_ru, '[]'::jsonb),
    coalesce(p_features_en, '[]'::jsonb),
    coalesce(p_sort_order, 0)
  )
  on conflict (slug) do update set
    title                    = excluded.title,
    tagline                  = excluded.tagline,
    tagline_en               = excluded.tagline_en,
    icon_url                 = excluded.icon_url,
    cover_url                = excluded.cover_url,
    page_url                 = excluded.page_url,
    price_rub                = excluded.price_rub,
    price_usd                = excluded.price_usd,
    is_published             = excluded.is_published,
    is_announcement          = excluded.is_announcement,
    is_preorder              = excluded.is_preorder,
    preorder_bonus_ru        = excluded.preorder_bonus_ru,
    preorder_bonus_en        = excluded.preorder_bonus_en,
    announcement_mode        = excluded.announcement_mode,
    announcement_quarter     = excluded.announcement_quarter,
    announcement_year        = excluded.announcement_year,
    announcement_date        = excluded.announcement_date,
    announcement_quarter_end = excluded.announcement_quarter_end,
    announcement_year_end    = excluded.announcement_year_end,
    announcement_date_end    = excluded.announcement_date_end,
    features_ru              = excluded.features_ru,
    features_en              = excluded.features_en,
    sort_order               = excluded.sort_order
  returning * into v_row;

  return v_row;
end;
$$;

revoke execute on function public.admin_game_save(
  text, text, text, text, text, text, text, integer, integer,
  boolean, boolean, text, smallint, integer, date, jsonb, jsonb, integer,
  boolean, text, text, smallint, integer, date
) from public, anon;

grant execute on function public.admin_game_save(
  text, text, text, text, text, text, text, integer, integer,
  boolean, boolean, text, smallint, integer, date, jsonb, jsonb, integer,
  boolean, text, text, smallint, integer, date
) to authenticated;

-- ════════════════════════════════════════════════════════════════════════════
--  2. ПРОМОКОДЫ С ПРОИЗВОЛЬНЫМ КОЛИЧЕСТВОМ НАГРАД
-- ════════════════════════════════════════════════════════════════════════════
alter table public.promo_codes
  add column if not exists rewards jsonb not null default '[]'::jsonb;

alter table public.promo_codes
  drop constraint if exists promo_shape,
  add constraint promo_shape check (
    jsonb_typeof(rewards) = 'array' and (
      jsonb_array_length(rewards) > 0
      or (kind = 'discount' and license_days is null
          and ((percent_off is not null) <> (amount_off is not null)))
      or (kind = 'license' and percent_off is null and amount_off is null)
    )
  );

alter table public.wallet_transactions
  drop constraint if exists wallet_transactions_kind_check,
  add constraint wallet_transactions_kind_check
    check (kind in ('topup', 'purchase', 'refund', 'admin_adjust', 'promo'));

alter table public.points_transactions
  drop constraint if exists points_transactions_kind_check,
  add constraint points_transactions_kind_check
    check (kind in ('earn', 'redeem', 'earn_clawback', 'redeem_refund', 'admin_adjust', 'promo'));

create or replace function public._promo_rewards(p_rec public.promo_codes)
returns jsonb
language sql
immutable
as $$
  select case
    when jsonb_typeof(p_rec.rewards) = 'array' and jsonb_array_length(p_rec.rewards) > 0
      then p_rec.rewards
    when p_rec.kind = 'license'
      then jsonb_build_array(jsonb_build_object(
        'type', 'license',
        'game_slug', p_rec.game_slug,
        'days', p_rec.license_days
      ))
    else
      jsonb_build_array(jsonb_build_object(
        'type', 'discount',
        'game_slug', p_rec.game_slug,
        'percent_off', p_rec.percent_off,
        'amount_off', p_rec.amount_off
      ))
  end;
$$;

revoke execute on function public._promo_rewards(public.promo_codes) from public, anon, authenticated;

create or replace function public._promo_best_discount(
  p_rec       public.promo_codes,
  p_game_slug text,
  p_full      integer
)
returns table (
  price       integer,
  percent_off smallint,
  amount_off  integer
)
language plpgsql
immutable
as $$
declare
  v_item   jsonb;
  v_pct    smallint;
  v_amt    integer;
  v_item_g text;
  v_cand   integer;
  v_best   integer := null;
  v_bpct   smallint := null;
  v_bamt   integer := null;
begin
  for v_item in select value from jsonb_array_elements(public._promo_rewards(p_rec))
  loop
    if coalesce(v_item->>'type', '') <> 'discount' then continue; end if;
    v_item_g := nullif(lower(trim(coalesce(v_item->>'game_slug', ''))), '');
    if v_item_g is not null and p_game_slug is not null and v_item_g is distinct from lower(trim(p_game_slug)) then
      continue;
    end if;

    v_pct := nullif(v_item->>'percent_off', '')::smallint;
    v_amt := nullif(v_item->>'amount_off', '')::integer;

    if v_pct is not null and v_pct between 1 and 99 then
      v_cand := greatest(100, p_full - (p_full * v_pct) / 100);
    elsif v_amt is not null and v_amt > 0 then
      v_cand := greatest(100, p_full - v_amt);
    else
      continue;
    end if;

    if v_best is null or v_cand < v_best then
      v_best := v_cand;
      v_bpct := v_pct;
      v_bamt := v_amt;
    end if;
  end loop;

  if v_best is not null then
    price := v_best;
    percent_off := v_bpct;
    amount_off := v_bamt;
    return next;
  end if;
end;
$$;

revoke execute on function public._promo_best_discount(public.promo_codes, text, integer) from public, anon, authenticated;

create or replace function public.promo_preview(p_code text, p_game_slug text default null)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user         uuid := auth.uid();
  v_reason       text;
  v_rec          public.promo_codes;
  v_rewards      jsonb;
  v_item         jsonb;
  v_has_instant  boolean := false;
  v_has_discount boolean := false;
  v_first_lic    jsonb := null;
  v_currency     text;
  v_game         public.games%rowtype;
  v_full         integer := null;
  v_final        integer := null;
  v_bpct         smallint := null;
  v_bamt         integer := null;
  v_sale_p       integer := null;
  v_sale_wins    boolean := false;
begin
  if v_user is null then raise exception 'not_authenticated'; end if;
  perform public.assert_not_banned();

  select c.reason, c.rec into v_reason, v_rec
    from public._promo_check(p_code, nullif(lower(trim(coalesce(p_game_slug, ''))), ''), v_user) as c;

  -- Если промокод не привязан к одной игре глобально (game_slug is null),
  -- _promo_check вернул wrong_game быть не может. Но если код на конкретную игру,
  -- а вызван из кабинета без совпадения выбранной игры при наличии других наград —
  -- оставляем штатную проверку _promo_check.
  if v_reason is not null then
    return jsonb_build_object('ok', false, 'reason', v_reason);
  end if;

  v_rewards := public._promo_rewards(v_rec);

  for v_item in select value from jsonb_array_elements(v_rewards)
  loop
    if coalesce(v_item->>'type', '') = 'discount' then
      v_has_discount := true;
    else
      v_has_instant := true;
      if v_first_lic is null and coalesce(v_item->>'type', '') = 'license' then
        v_first_lic := v_item;
      end if;
    end if;
  end loop;

  if v_has_discount and p_game_slug is not null and btrim(p_game_slug) <> '' then
    select * into v_game from public.games where slug = lower(trim(p_game_slug)) and is_published;
    if found then
      select currency into v_currency from public.profiles where id = v_user;
      v_currency := coalesce(v_currency, 'USD');
      v_full := case when v_currency = 'RUB' then v_game.price_rub else v_game.price_usd end;
      if v_full is not null then
        select bd.price, bd.percent_off, bd.amount_off
          into v_final, v_bpct, v_bamt
          from public._promo_best_discount(v_rec, v_game.slug, v_full) bd;
        if v_final is not null then
          select sb.price into v_sale_p
            from public._sale_best(v_game.slug, v_currency, v_full) sb;
          if v_sale_p is not null and v_sale_p <= v_final then
            v_sale_wins := true;
          end if;
        end if;
      end if;
    end if;
  end if;

  -- Совместимость со старым форматом для одиночной лицензии или одиночной скидки:
  if jsonb_array_length(v_rewards) = 1 and not v_has_discount and v_first_lic is not null then
    return jsonb_build_object(
      'ok', true,
      'kind', 'license',
      'days', nullif(v_first_lic->>'days', '')::integer,
      'game', coalesce(nullif(v_first_lic->>'game_slug', ''), v_rec.game_slug, p_game_slug),
      'has_instant', true,
      'has_discount', false,
      'rewards', v_rewards
    );
  end if;

  if not v_has_instant and v_has_discount then
    if v_full is null then
      -- Запрос без цены/игры или игра не найдена
      return jsonb_build_object(
        'ok', true,
        'kind', 'discount',
        'has_instant', false,
        'has_discount', true,
        'rewards', v_rewards,
        'percent_off', coalesce(v_bpct, v_rec.percent_off),
        'amount_off', coalesce(v_bamt, v_rec.amount_off)
      );
    end if;
    return jsonb_build_object(
      'ok', true,
      'kind', 'discount',
      'has_instant', false,
      'has_discount', true,
      'sale_wins', v_sale_wins,
      'currency', v_currency,
      'amount_full', v_full,
      'amount', coalesce(v_final, v_full),
      'percent_off', coalesce(v_bpct, v_rec.percent_off),
      'amount_off', coalesce(v_bamt, v_rec.amount_off),
      'rewards', v_rewards
    );
  end if;

  return jsonb_build_object(
    'ok', true,
    'kind', case when v_has_discount then 'bundle' else 'multi' end,
    'has_instant', v_has_instant,
    'has_discount', v_has_discount,
    'sale_wins', v_sale_wins,
    'currency', v_currency,
    'amount_full', v_full,
    'amount', v_final,
    'percent_off', coalesce(v_bpct, v_rec.percent_off),
    'amount_off', coalesce(v_bamt, v_rec.amount_off),
    'days', case when v_first_lic is not null then nullif(v_first_lic->>'days', '')::integer else null end,
    'game', case when v_first_lic is not null then coalesce(nullif(v_first_lic->>'game_slug', ''), v_rec.game_slug, p_game_slug) else null end,
    'rewards', v_rewards
  );
end;
$$;

drop function if exists public.promo_redeem(text, text);
create or replace function public.promo_redeem(p_code text, p_game_slug text default null)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user         uuid := auth.uid();
  v_reason       text;
  v_rec          public.promo_codes;
  v_rewards      jsonb;
  v_item         jsonb;
  v_type         text;
  v_has_instant  boolean := false;
  v_applied_cnt  integer := 0;
  v_owned_skip   integer := 0;
  v_applied      jsonb := '[]'::jsonb;
  v_currency     text;
  v_game         text;
  v_days         integer;
  v_exp          timestamptz;
  v_lic          uuid;
  v_first_lic    uuid := null;
  v_first_game   text := null;
  v_first_days   integer := null;
  v_first_exp    timestamptz := null;
  v_old          public.licenses%rowtype;
  v_wamt         integer;
  v_wbal         integer;
  v_pamt         integer;
  v_pbal         integer;
  v_bslug        text;
  v_badge        public.badges%rowtype;
begin
  if v_user is null then raise exception 'not_authenticated'; end if;
  perform public.assert_not_banned();

  select c.reason, c.rec into v_reason, v_rec
    from public._promo_check(p_code, nullif(lower(trim(coalesce(p_game_slug, ''))), ''), v_user) as c;
  if v_reason is not null then
    return jsonb_build_object('ok', false, 'reason', v_reason);
  end if;

  select currency into v_currency from public.profiles where id = v_user;
  v_currency := coalesce(v_currency, 'USD');

  v_rewards := public._promo_rewards(v_rec);

  for v_item in select value from jsonb_array_elements(v_rewards)
  loop
    v_type := lower(trim(coalesce(v_item->>'type', '')));
    if v_type = 'discount' then
      continue;
    end if;

    v_has_instant := true;

    if v_type = 'license' then
      v_game := lower(trim(coalesce(nullif(v_item->>'game_slug', ''), v_rec.game_slug, p_game_slug, '')));
      if v_game = '' or not exists (select 1 from public.games where slug = v_game) then
        raise exception 'game_not_found';
      end if;

      v_days := nullif(v_item->>'days', '')::integer;
      v_exp := case when v_days is null or v_days <= 0 then null else now() + (v_days || ' days')::interval end;

      select * into v_old from public.licenses
       where user_id = v_user and game_slug = v_game and revoked_at is null
       order by (expires_at is null) desc, expires_at desc nulls first
       limit 1;

      if found then
        if v_old.expires_at is null then
          v_owned_skip := v_owned_skip + 1;
          v_applied := v_applied || jsonb_build_object(
            'type', 'license', 'game', v_game, 'status', 'already_owned'
          );
          continue;
        end if;
        if v_exp is null then
          update public.licenses set expires_at = null, source = 'promo' where id = v_old.id;
        else
          update public.licenses
             set expires_at = greatest(v_old.expires_at, now()) + (v_days || ' days')::interval
           where id = v_old.id;
        end if;
        v_lic := v_old.id;
      else
        insert into public.licenses (user_id, game_slug, source, expires_at)
        values (v_user, v_game, 'promo', v_exp)
        returning id into v_lic;
      end if;

      select expires_at into v_exp from public.licenses where id = v_lic;
      v_applied_cnt := v_applied_cnt + 1;
      if v_first_lic is null then
        v_first_lic := v_lic;
        v_first_game := v_game;
        v_first_days := v_days;
        v_first_exp := v_exp;
      end if;
      v_applied := v_applied || jsonb_build_object(
        'type', 'license',
        'game', v_game,
        'days', v_days,
        'expires_at', v_exp,
        'status', 'granted'
      );

    elsif v_type = 'wallet' then
      v_wamt := case
        when v_currency = 'RUB' then coalesce(nullif((v_item->>'amount_rub')::integer, 0), nullif((v_item->>'amount')::integer, 0), 0)
        else coalesce(nullif((v_item->>'amount_usd')::integer, 0), nullif((v_item->>'amount')::integer, 0), 0)
      end;
      if v_wamt > 0 then
        insert into public.wallets (user_id, balance, updated_at)
        values (v_user, v_wamt, now())
        on conflict (user_id) do update
          set balance = public.wallets.balance + excluded.balance,
              updated_at = now()
        returning balance into v_wbal;

        insert into public.wallet_transactions (user_id, kind, amount, balance_after, note)
        values (v_user, 'promo', v_wamt, v_wbal, 'промокод ' || v_rec.code);

        v_applied_cnt := v_applied_cnt + 1;
        v_applied := v_applied || jsonb_build_object(
          'type', 'wallet', 'amount', v_wamt, 'currency', v_currency, 'status', 'granted'
        );
      end if;

    elsif v_type = 'points' then
      v_pamt := coalesce(nullif((v_item->>'amount')::integer, 0), 0);
      if v_pamt > 0 then
        insert into public.points (user_id, balance, updated_at)
        values (v_user, v_pamt, now())
        on conflict (user_id) do update
          set balance = public.points.balance + excluded.balance,
              updated_at = now()
        returning balance into v_pbal;

        insert into public.points_transactions (user_id, kind, amount, balance_after, note)
        values (v_user, 'promo', v_pamt, v_pbal, 'промокод ' || v_rec.code);

        v_applied_cnt := v_applied_cnt + 1;
        v_applied := v_applied || jsonb_build_object(
          'type', 'points', 'amount', v_pamt, 'currency', v_currency, 'status', 'granted'
        );
      end if;

    elsif v_type = 'badge' then
      v_bslug := lower(trim(coalesce(v_item->>'badge_slug', '')));
      if v_bslug <> '' then
        select * into v_badge from public.badges where slug = v_bslug;
        if found then
          insert into public.user_badges (user_id, badge_id, pinned)
          values (v_user, v_badge.id, v_badge.nick_allowed)
          on conflict (user_id, badge_id) do nothing;

          v_applied_cnt := v_applied_cnt + 1;
          v_applied := v_applied || jsonb_build_object(
            'type', 'badge',
            'badge_slug', v_bslug,
            'title_ru', v_badge.title_ru,
            'title_en', v_badge.title_en,
            'status', 'granted'
          );
        end if;
      end if;
    end if;
  end loop;

  if not v_has_instant then
    return jsonb_build_object('ok', false, 'reason', 'not_a_license_code');
  end if;

  if v_applied_cnt = 0 then
    if v_owned_skip > 0 then
      return jsonb_build_object('ok', false, 'reason', 'already_owned');
    end if;
    return jsonb_build_object('ok', false, 'reason', 'not_a_license_code');
  end if;

  insert into public.promo_redemptions (code, user_id, license_id)
  values (v_rec.code, v_user, v_first_lic);
  update public.promo_codes set uses = uses + 1 where code = v_rec.code;

  return jsonb_build_object(
    'ok', true,
    'kind', case when jsonb_array_length(v_applied) = 1 and v_first_game is not null then 'license' else 'multi' end,
    'game', v_first_game,
    'days', v_first_days,
    'expires_at', v_first_exp,
    'applied', v_applied,
    'rewards', v_rewards
  );
end;
$$;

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
    if v_reason is null then
      select bd.price into v_promo_p
        from public._promo_best_discount(v_rec, p_game_slug, v_full) bd;
      if v_promo_p is not null and v_promo_p < v_amount then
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

drop function if exists public.admin_promo_save(
  text, text, text, smallint, integer, integer, integer, smallint,
  timestamptz, timestamptz, boolean, text
);

drop function if exists public.admin_promo_save(
  text, text, text, smallint, integer, integer, integer, smallint,
  timestamptz, timestamptz, boolean, text, jsonb
);

create or replace function public.admin_promo_save(
  p_code           text,
  p_kind           text default 'license',
  p_game_slug      text default null,
  p_percent_off    smallint default null,
  p_amount_off     integer default null,
  p_license_days   integer default null,
  p_max_uses       integer default null,
  p_per_user_limit smallint default 1,
  p_starts_at      timestamptz default null,
  p_expires_at     timestamptz default null,
  p_active         boolean default true,
  p_note           text default null,
  p_rewards        jsonb default null
)
returns public.promo_codes
language plpgsql
security definer
set search_path = public
as $$
declare
  v              public.promo_codes;
  v_rewards      jsonb := coalesce(p_rewards, '[]'::jsonb);
  v_kind         text := coalesce(nullif(trim(coalesce(p_kind, '')), ''), 'license');
  v_game         text := nullif(lower(trim(coalesce(p_game_slug, ''))), '');
  v_pct          smallint := p_percent_off;
  v_amt          integer := p_amount_off;
  v_days         integer := p_license_days;
  v_item         jsonb;
  v_first_disc   jsonb := null;
  v_first_lic    jsonb := null;
  v_has_other    boolean := false;
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  if btrim(coalesce(p_code, '')) = '' then raise exception 'code_required'; end if;

  if jsonb_typeof(v_rewards) <> 'array' then
    v_rewards := '[]'::jsonb;
  end if;

  if jsonb_array_length(v_rewards) > 0 then
    for v_item in select value from jsonb_array_elements(v_rewards)
    loop
      if coalesce(v_item->>'type', '') = 'discount' and v_first_disc is null then
        v_first_disc := v_item;
      elsif coalesce(v_item->>'type', '') = 'license' and v_first_lic is null then
        v_first_lic := v_item;
      else
        v_has_other := true;
      end if;
    end loop;

    if v_first_lic is not null or v_has_other then
      v_kind := 'license';
      v_pct := null;
      v_amt := null;
      v_days := case when v_first_lic is not null then nullif(v_first_lic->>'days', '')::integer else null end;
      -- Многокомпонентные промокоды не блокируются по одной игре на уровне шапки
      if jsonb_array_length(v_rewards) = 1 and v_first_lic is not null then
        v_game := coalesce(nullif(lower(trim(coalesce(v_first_lic->>'game_slug', ''))), ''), v_game);
      else
        v_game := null;
      end if;
    elsif v_first_disc is not null then
      v_kind := 'discount';
      v_days := null;
      v_pct := nullif(v_first_disc->>'percent_off', '')::smallint;
      v_amt := nullif(v_first_disc->>'amount_off', '')::integer;
      v_game := coalesce(nullif(lower(trim(coalesce(v_first_disc->>'game_slug', ''))), ''), v_game);
    end if;
  end if;

  insert into public.promo_codes as pc
    (code, kind, game_slug, percent_off, amount_off, license_days, rewards,
     max_uses, per_user_limit, starts_at, expires_at, active, note, created_by)
  values
    (upper(btrim(p_code)), v_kind::public.promo_kind, v_game, v_pct, v_amt,
     v_days, v_rewards, p_max_uses, coalesce(p_per_user_limit, 1), p_starts_at, p_expires_at,
     coalesce(p_active, true), p_note, auth.uid())
  on conflict (code) do update set
    kind           = excluded.kind,
    game_slug      = excluded.game_slug,
    percent_off    = excluded.percent_off,
    amount_off     = excluded.amount_off,
    license_days   = excluded.license_days,
    rewards        = excluded.rewards,
    max_uses       = excluded.max_uses,
    per_user_limit = excluded.per_user_limit,
    starts_at      = excluded.starts_at,
    expires_at     = excluded.expires_at,
    active         = excluded.active,
    note           = excluded.note
  returning * into v;

  return v;
end;
$$;

revoke execute on function public.promo_preview(text, text) from public, anon;
revoke execute on function public.promo_redeem(text, text) from public, anon;
revoke execute on function public.create_order(text, text, boolean) from public, anon;
revoke execute on function public.admin_promo_save(
  text, text, text, smallint, integer, integer, integer, smallint,
  timestamptz, timestamptz, boolean, text, jsonb
) from public, anon;

grant execute on function public.promo_preview(text, text) to authenticated;
grant execute on function public.promo_redeem(text, text) to authenticated;
grant execute on function public.create_order(text, text, boolean) to authenticated;
grant execute on function public.admin_promo_save(
  text, text, text, smallint, integer, integer, integer, smallint,
  timestamptz, timestamptz, boolean, text, jsonb
) to authenticated;

-- ════════════════════════════════════════════════════════════════════════════
--  3. ВИКИ CMS ДЛЯ ВСЕХ САЙТОВ И БУДУЩИХ ИГР
-- ════════════════════════════════════════════════════════════════════════════
create table if not exists public.wiki_articles (
  id             uuid primary key default gen_random_uuid(),
  scope          text not null,          -- 'studio', 'byte-blaster', 'hearthhold', или slug игры
  slug           text not null,          -- 'controls', 'madness-fight-alpha', 'first-games/stickman-game'
  section_anchor text,                   -- опциональный якорь #id для встраивания в разделы игр
  category_ru    text,
  category_en    text,
  title_ru       text not null,
  title_en       text not null,
  summary_ru     text,
  summary_en     text,
  body_ru        text not null default '',
  body_en        text not null default '',
  icon           text not null default 'book',
  sort_order     integer not null default 100,
  is_published   boolean not null default true,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),

  constraint wiki_articles_scope_slug_uniq unique (scope, slug),
  constraint wiki_articles_scope_chk check (scope ~ '^[a-z0-9][a-z0-9-]{0,47}$'),
  constraint wiki_articles_slug_chk  check (slug  ~ '^[a-z0-9][a-z0-9\/_-]{0,95}$'),
  constraint wiki_articles_icon_chk  check (icon  ~ '^[a-z0-9-]{1,32}$')
);

create index if not exists wiki_articles_scope_idx
  on public.wiki_articles (scope, sort_order, created_at);

alter table public.wiki_articles enable row level security;

drop policy if exists "wiki articles public select" on public.wiki_articles;
create policy "wiki articles public select" on public.wiki_articles
  for select using (is_published or public.is_admin());

create or replace function public.admin_wiki_list(p_scope text default null)
returns setof public.wiki_articles
language plpgsql
security definer
set search_path = public
as $$
declare
  v_scope text := nullif(lower(trim(coalesce(p_scope, ''))), '');
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  return query
    select * from public.wiki_articles
     where (v_scope is null or scope = v_scope)
     order by scope asc, sort_order asc, created_at asc;
end;
$$;

create or replace function public.admin_wiki_save(
  p_id             uuid default null,
  p_scope          text default 'studio',
  p_slug           text default null,
  p_section_anchor text default null,
  p_category_ru    text default null,
  p_category_en    text default null,
  p_title_ru       text default null,
  p_title_en       text default null,
  p_summary_ru     text default null,
  p_summary_en     text default null,
  p_body_ru        text default '',
  p_body_en        text default '',
  p_icon           text default 'book',
  p_sort_order     integer default 100,
  p_is_published   boolean default true
)
returns public.wiki_articles
language plpgsql
security definer
set search_path = public
as $$
declare
  v_scope text := lower(trim(coalesce(p_scope, '')));
  v_slug  text := lower(trim(coalesce(p_slug, '')));
  v_icon  text := coalesce(nullif(lower(trim(coalesce(p_icon, ''))), ''), 'book');
  v_t_ru  text := trim(coalesce(p_title_ru, ''));
  v_t_en  text := coalesce(nullif(trim(coalesce(p_title_en, '')), ''), v_t_ru);
  v_row   public.wiki_articles;
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  if v_scope !~ '^[a-z0-9][a-z0-9-]{0,47}$' then raise exception 'invalid_wiki_scope'; end if;
  if v_slug !~ '^[a-z0-9][a-z0-9\/_-]{0,95}$' then raise exception 'invalid_wiki_slug'; end if;
  if v_t_ru = '' then raise exception 'wiki_title_required'; end if;
  if v_icon !~ '^[a-z0-9-]{1,32}$' then v_icon := 'book'; end if;

  if p_id is not null then
    update public.wiki_articles set
      scope          = v_scope,
      slug           = v_slug,
      section_anchor = nullif(trim(coalesce(p_section_anchor, '')), ''),
      category_ru    = nullif(trim(coalesce(p_category_ru, '')), ''),
      category_en    = nullif(trim(coalesce(p_category_en, '')), ''),
      title_ru       = v_t_ru,
      title_en       = v_t_en,
      summary_ru     = nullif(trim(coalesce(p_summary_ru, '')), ''),
      summary_en     = nullif(trim(coalesce(p_summary_en, '')), ''),
      body_ru        = coalesce(p_body_ru, ''),
      body_en        = coalesce(nullif(p_body_en, ''), p_body_ru, ''),
      icon           = v_icon,
      sort_order     = coalesce(p_sort_order, 100),
      is_published   = coalesce(p_is_published, true),
      updated_at     = now()
     where id = p_id
     returning * into v_row;
    if found then return v_row; end if;
  end if;

  insert into public.wiki_articles (
    scope, slug, section_anchor, category_ru, category_en,
    title_ru, title_en, summary_ru, summary_en, body_ru, body_en,
    icon, sort_order, is_published, updated_at
  ) values (
    v_scope, v_slug,
    nullif(trim(coalesce(p_section_anchor, '')), ''),
    nullif(trim(coalesce(p_category_ru, '')), ''),
    nullif(trim(coalesce(p_category_en, '')), ''),
    v_t_ru, v_t_en,
    nullif(trim(coalesce(p_summary_ru, '')), ''),
    nullif(trim(coalesce(p_summary_en, '')), ''),
    coalesce(p_body_ru, ''),
    coalesce(nullif(p_body_en, ''), p_body_ru, ''),
    v_icon,
    coalesce(p_sort_order, 100),
    coalesce(p_is_published, true),
    now()
  )
  on conflict (scope, slug) do update set
    section_anchor = excluded.section_anchor,
    category_ru    = excluded.category_ru,
    category_en    = excluded.category_en,
    title_ru       = excluded.title_ru,
    title_en       = excluded.title_en,
    summary_ru     = excluded.summary_ru,
    summary_en     = excluded.summary_en,
    body_ru        = excluded.body_ru,
    body_en        = excluded.body_en,
    icon           = excluded.icon,
    sort_order     = excluded.sort_order,
    is_published   = excluded.is_published,
    updated_at     = now()
  returning * into v_row;

  return v_row;
end;
$$;

create or replace function public.admin_wiki_delete(p_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  delete from public.wiki_articles where id = p_id;
end;
$$;

revoke execute on function public.admin_wiki_list(text) from public, anon;
revoke execute on function public.admin_wiki_save(
  uuid, text, text, text, text, text, text, text, text, text, text, text, text, integer, boolean
) from public, anon;
revoke execute on function public.admin_wiki_delete(uuid) from public, anon;

grant execute on function public.admin_wiki_list(text) to authenticated;
grant execute on function public.admin_wiki_save(
  uuid, text, text, text, text, text, text, text, text, text, text, text, text, integer, boolean
) to authenticated;
grant execute on function public.admin_wiki_delete(uuid) to authenticated;
