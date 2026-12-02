-- Pixset Studio: 0037 — Полный паритет лицензий, админки и промокодов для Hearthhold.
--
-- Решает проблему с выдачей лицензий Hearthhold и выравнивает возможности
-- управления игрой между Byte Blaster и Hearthhold (без онлайн/мультиплеера):
--   1. Политика SELECT на public.games открывает администратору все игры
--      (включая неопубликованные и предрелизные), чтобы выпадающие списки в
--      админке всегда содержали Hearthhold.
--   2. Гарантирует наличие записей `byte-blaster` и `hearthhold` в public.games
--      и public.game_tabs (идемпотентно).
--   3. Определяет / обновляет RPC управления лицензиями, игроками и заказами:
--        - admin_grant_license(p_email, p_game_slug, p_source)
--        - admin_revoke_license(p_email, p_game_slug)
--        - admin_transfer_license(p_from_email, p_to_email, p_game_slug)
--        - admin_list_licenses()
--        - admin_list_players()
--        - admin_list_orders()
--        - admin_mark_paid(p_order_id)
--        - admin_cancel_order(p_order_id, p_reason)
--        - admin_refund_order(p_order_id, p_reason)
--      Выдача, отзыв и перенос работают для любой игры из public.games,
--      включая неопубликованные / анонсированные игры (например Hearthhold).
--   4. Расширяет admin_totals(p_game_slug default null) и
--      admin_daily_stats(p_days default 30, p_game_slug default null) поддержкой
--      фильтра по конкретной игре (для /Hearthhold/admin/ и /byte-blaster/admin/).
--   5. Разрешает погашение лицензионных промокодов (promo_redeem) для любой игры
--      из public.games, в том числе до её публичного релиза.
--
-- Применить: Supabase -> SQL Editor -> выполнить целиком (после 0035 и 0036).

-- ── 1. Видимость неопубликованных игр для администратора ─────────────────────
drop policy if exists "published games are public" on public.games;
create policy "published games are public" on public.games
  for select using (is_published or public.is_admin());

-- Гарантируем наличие ключевых игр и вкладок каталога.
insert into public.games (
  slug, title, tagline, icon_url, cover_url, is_published
)
values
  ('byte-blaster', 'Byte Blaster', 'Взломай сеть GRID', '/byte-blaster/assets/logo.png', '/byte-blaster/assets/logo-512.png', true),
  ('hearthhold',   'Hearthhold',   'Атмосферный симулятор колонии в живом воксельном 3D-мире', '/Hearthhold/assets/logo.png', '/Hearthhold/assets/logo-cover.jpg', false)
on conflict (slug) do update set
  icon_url  = coalesce(public.games.icon_url, excluded.icon_url),
  cover_url = coalesce(public.games.cover_url, excluded.cover_url),
  tagline   = coalesce(public.games.tagline, excluded.tagline);

do $$
begin
  if exists (select 1 from information_schema.tables where table_schema = 'public' and table_name = 'game_tabs') then
    insert into public.game_tabs (id, label, href, game_slug, icon_url, visible, sort_order)
    values
      ('byte-blaster', 'Byte Blaster', '/byte-blaster/', 'byte-blaster', '/byte-blaster/assets/logo.png', true, 0),
      ('hearthhold',   'Hearthhold',   '/Hearthhold/',   'hearthhold',   '/Hearthhold/assets/logo.png',   true, 1)
    on conflict (id) do nothing;
  end if;
end $$;

-- ── 2. Ручная выдача, отзыв и перенос лицензий для любой игры каталога ───────
drop function if exists public.admin_grant_license(text, text);
drop function if exists public.admin_grant_license(text, text, text);
create function public.admin_grant_license(
  p_email     text,
  p_game_slug text,
  p_source    text default 'manual'
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user   uuid;
  v_slug   text := lower(trim(coalesce(p_game_slug, '')));
  v_source text := coalesce(nullif(trim(coalesce(p_source, '')), ''), 'manual');
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;

  select u.id into v_user
    from auth.users u
   where lower(u.email) = lower(trim(coalesce(p_email, '')))
   limit 1;
  if v_user is null then raise exception 'user_not_found'; end if;

  if not exists (select 1 from public.games where slug = v_slug) then
    raise exception 'game_not_found';
  end if;

  insert into public.licenses (user_id, game_slug, source, granted_at, revoked_at, expires_at)
  values (v_user, v_slug, v_source, now(), null, null)
  on conflict (user_id, game_slug) do update set
    source     = excluded.source,
    granted_at = now(),
    revoked_at = null,
    expires_at = null;
end;
$$;

drop function if exists public.admin_revoke_license(text, text);
create function public.admin_revoke_license(
  p_email     text,
  p_game_slug text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid;
  v_slug text := lower(trim(coalesce(p_game_slug, '')));
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;

  select u.id into v_user
    from auth.users u
   where lower(u.email) = lower(trim(coalesce(p_email, '')))
   limit 1;
  if v_user is null then raise exception 'user_not_found'; end if;

  update public.licenses
     set revoked_at = now()
   where user_id = v_user
     and game_slug = v_slug
     and revoked_at is null;

  if not found then raise exception 'no_active_license'; end if;
end;
$$;

drop function if exists public.admin_transfer_license(text, text, text);
create function public.admin_transfer_license(
  p_from_email text,
  p_to_email   text,
  p_game_slug  text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_from_mail text := lower(trim(coalesce(p_from_email, '')));
  v_to_mail   text := lower(trim(coalesce(p_to_email, '')));
  v_slug      text := lower(trim(coalesce(p_game_slug, '')));
  v_from      uuid;
  v_to        uuid;
  v_lic       public.licenses%rowtype;
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  if v_from_mail = '' or v_to_mail = '' then raise exception 'user_not_found'; end if;
  if v_from_mail = v_to_mail then raise exception 'same_email'; end if;

  select u.id into v_from from auth.users u where lower(u.email) = v_from_mail limit 1;
  if v_from is null then raise exception 'from_not_found'; end if;

  select u.id into v_to from auth.users u where lower(u.email) = v_to_mail limit 1;
  if v_to is null then raise exception 'to_not_found'; end if;

  if not exists (select 1 from public.games where slug = v_slug) then
    raise exception 'game_not_found';
  end if;

  select * into v_lic
    from public.licenses
   where user_id = v_from
     and game_slug = v_slug
     and revoked_at is null
     and (expires_at is null or expires_at > now())
   limit 1;
  if not found then raise exception 'no_active_license'; end if;

  update public.licenses
     set revoked_at = now()
   where id = v_lic.id;

  insert into public.licenses (user_id, game_slug, order_id, source, granted_at, revoked_at, expires_at)
  values (v_to, v_slug, v_lic.order_id, 'transfer', now(), null, v_lic.expires_at)
  on conflict (user_id, game_slug) do update set
    order_id   = coalesce(excluded.order_id, public.licenses.order_id),
    source     = 'transfer',
    granted_at = now(),
    revoked_at = null,
    expires_at = excluded.expires_at;
end;
$$;

-- ── 3. Списки лицензий, игроков и заказов ─────────────────────────────────────
drop function if exists public.admin_list_licenses();
create function public.admin_list_licenses()
returns table (
  email             text,
  game_slug         text,
  granted_at        timestamptz,
  expires_at        timestamptz,
  active            boolean,
  remaining_seconds double precision
)
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;

  return query
    select
      u.email::text,
      l.game_slug,
      l.granted_at,
      l.expires_at,
      (l.revoked_at is null and (l.expires_at is null or l.expires_at > now())) as active,
      case
        when l.revoked_at is null and l.expires_at is not null and l.expires_at > now()
          then extract(epoch from (l.expires_at - now()))
        else 0::double precision
      end as remaining_seconds
    from public.licenses l
    join auth.users u on u.id = l.user_id
    where l.revoked_at is null
    order by l.granted_at desc;
end;
$$;

drop function if exists public.admin_list_players();
create function public.admin_list_players()
returns table (
  created_at timestamptz,
  nickname   text,
  is_admin   boolean,
  email      text,
  games      text[]
)
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;

  return query
    select
      p.created_at,
      p.nickname,
      coalesce(p.is_admin, false) as is_admin,
      u.email::text,
      coalesce(
        array_agg(l.game_slug order by l.granted_at)
          filter (
            where l.id is not null
              and l.revoked_at is null
              and (l.expires_at is null or l.expires_at > now())
          ),
        array[]::text[]
      ) as games
    from public.profiles p
    join auth.users u on u.id = p.id
    left join public.licenses l on l.user_id = p.id
    group by p.id, p.created_at, p.nickname, p.is_admin, u.email
    order by p.created_at desc;
end;
$$;

drop function if exists public.admin_list_orders();
create function public.admin_list_orders()
returns table (
  id         uuid,
  created_at timestamptz,
  email      text,
  game_slug  text,
  kind       text,
  amount     integer,
  currency   text,
  status     public.order_status
)
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;

  return query
    select
      o.id,
      o.created_at,
      u.email::text,
      o.game_slug,
      coalesce(o.kind, 'purchase') as kind,
      o.amount,
      o.currency,
      o.status
    from public.orders o
    join auth.users u on u.id = o.user_id
    order by o.created_at desc
    limit 250;
end;
$$;

-- ── 4. Действия с заказами (подтвердить, отменить, вернуть) ──────────────────
drop function if exists public.admin_mark_paid(uuid);
create function public.admin_mark_paid(p_order_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;

  update public.orders
     set status  = 'paid',
         paid_at = coalesce(paid_at, now())
   where id = p_order_id;
  if not found then raise exception 'order_not_found'; end if;

  perform public.grant_paid_order(p_order_id);
end;
$$;

drop function if exists public.admin_cancel_order(uuid, text);
create function public.admin_cancel_order(
  p_order_id uuid,
  p_reason   text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_status public.order_status;
  v_note   text := coalesce(nullif(trim(coalesce(p_reason, '')), ''), 'отменён в админке');
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;

  select status into v_status from public.orders where id = p_order_id;
  if not found then raise exception 'order_not_found'; end if;
  if v_status <> 'pending' then raise exception 'order_not_pending'; end if;

  perform public._close_pending_order(p_order_id, v_note);
  update public.orders set status = 'failed' where id = p_order_id;
end;
$$;

drop function if exists public.admin_refund_order(uuid, text);
create function public.admin_refund_order(
  p_order_id uuid,
  p_reason   text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_status public.order_status;
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;

  select status into v_status from public.orders where id = p_order_id;
  if not found then raise exception 'order_not_found'; end if;
  if v_status <> 'paid' then raise exception 'order_not_paid'; end if;

  update public.orders set status = 'refunded' where id = p_order_id;
  perform public.revoke_paid_order(p_order_id);
end;
$$;

-- ── 5. Сводки и дневная статистика с фильтром по игре ────────────────────────
drop function if exists public.admin_totals();
drop function if exists public.admin_totals(text);
create function public.admin_totals(p_game_slug text default null)
returns table (
  players     bigint,
  licenses    bigint,
  paid_orders bigint,
  revenue_rub bigint,
  downloads   bigint
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_slug text := nullif(lower(trim(coalesce(p_game_slug, ''))), '');
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;

  if v_slug is null then
    return query
      select
        (select count(*) from public.profiles)::bigint as players,
        (select count(*) from public.licenses l
          where l.revoked_at is null and (l.expires_at is null or l.expires_at > now()))::bigint as licenses,
        (select count(*) from public.orders o where o.status = 'paid')::bigint as paid_orders,
        (select coalesce(sum(o.amount), 0) from public.orders o
          where o.status = 'paid' and o.currency = 'RUB')::bigint as revenue_rub,
        (select count(*) from public.download_log)::bigint as downloads;
  else
    return query
      select
        (select count(distinct uid) from (
          select l.user_id as uid
            from public.licenses l
           where l.game_slug = v_slug
             and l.revoked_at is null
             and (l.expires_at is null or l.expires_at > now())
          union
          select gs.user_id as uid
            from public.game_stats gs
           where gs.game_slug = v_slug
        ) t)::bigint as players,
        (select count(*) from public.licenses l
          where l.game_slug = v_slug
            and l.revoked_at is null
            and (l.expires_at is null or l.expires_at > now()))::bigint as licenses,
        (select count(*) from public.orders o
          where o.game_slug = v_slug and o.status = 'paid')::bigint as paid_orders,
        (select coalesce(sum(o.amount), 0) from public.orders o
          where o.game_slug = v_slug and o.status = 'paid' and o.currency = 'RUB')::bigint as revenue_rub,
        (select count(*)
           from public.download_log dl
           join public.releases r on r.id = dl.release_id
          where r.game_slug = v_slug)::bigint as downloads;
  end if;
end;
$$;

drop function if exists public.admin_daily_stats(integer);
drop function if exists public.admin_daily_stats(integer, text);
create function public.admin_daily_stats(
  p_days      integer default 30,
  p_game_slug text    default null
)
returns table (
  d         date,
  signups   bigint,
  purchases bigint,
  revenue   bigint,
  downloads bigint
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_days integer := greatest(1, least(365, coalesce(p_days, 30)));
  v_slug text    := nullif(lower(trim(coalesce(p_game_slug, ''))), '');
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;

  return query
    with days as (
      select generate_series(
        current_date - (v_days - 1),
        current_date,
        interval '1 day'
      )::date as day
    ),
    su as (
      select (p.created_at at time zone 'UTC')::date as day, count(*)::bigint as n
        from public.profiles p
       where p.created_at >= current_date - (v_days - 1)
       group by 1
    ),
    po as (
      select
        (coalesce(o.paid_at, o.created_at) at time zone 'UTC')::date as day,
        count(*)::bigint as n,
        coalesce(sum(case when o.currency = 'RUB' then o.amount else 0 end), 0)::bigint as rev
        from public.orders o
       where o.status = 'paid'
         and coalesce(o.paid_at, o.created_at) >= current_date - (v_days - 1)
         and (v_slug is null or o.game_slug = v_slug)
       group by 1
    ),
    dl as (
      select (d0.created_at at time zone 'UTC')::date as day, count(*)::bigint as n
        from public.download_log d0
        join public.releases r on r.id = d0.release_id
       where d0.created_at >= current_date - (v_days - 1)
         and (v_slug is null or r.game_slug = v_slug)
       group by 1
    )
    select
      days.day as d,
      coalesce(su.n, 0)  as signups,
      coalesce(po.n, 0)  as purchases,
      coalesce(po.rev, 0) as revenue,
      coalesce(dl.n, 0)  as downloads
    from days
    left join su on su.day = days.day
    left join po on po.day = days.day
    left join dl on dl.day = days.day
    order by days.day asc;
end;
$$;

-- ── 6. Лицензионные промокоды работают для любой игры каталога ───────────────
create or replace function public.promo_redeem(p_code text, p_game_slug text)
returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $$
declare
  v_user    uuid := auth.uid();
  v_reason  text;
  v_rec     public.promo_codes;
  v_game    text;
  v_exp     timestamptz;
  v_lic     uuid;
  v_old     public.licenses%rowtype;
begin
  if v_user is null then raise exception 'not_authenticated'; end if;
  perform public.assert_not_banned();

  select reason, rec into v_reason, v_rec from public._promo_check(p_code, p_game_slug, v_user);
  if v_reason is not null then
    return jsonb_build_object('ok', false, 'reason', v_reason);
  end if;
  if v_rec.kind <> 'license' then
    return jsonb_build_object('ok', false, 'reason', 'not_a_license_code');
  end if;

  v_game := lower(trim(coalesce(v_rec.game_slug, p_game_slug)));
  if not exists (select 1 from public.games where slug = v_game) then
    raise exception 'game_not_found';
  end if;

  v_exp := case when v_rec.license_days is null
                then null
                else now() + (v_rec.license_days || ' days')::interval end;

  select * into v_old from public.licenses
   where user_id = v_user and game_slug = v_game and revoked_at is null
   order by (expires_at is null) desc, expires_at desc nulls first
   limit 1;

  if found then
    if v_old.expires_at is null then
      return jsonb_build_object('ok', false, 'reason', 'already_owned');
    end if;
    if v_exp is null then
      update public.licenses set expires_at = null, source = 'promo' where id = v_old.id;
    else
      update public.licenses
         set expires_at = greatest(v_old.expires_at, now()) + (v_rec.license_days || ' days')::interval
       where id = v_old.id;
    end if;
    v_lic := v_old.id;
  else
    insert into public.licenses (user_id, game_slug, source, expires_at)
    values (v_user, v_game, 'promo', v_exp)
    returning id into v_lic;
  end if;

  insert into public.promo_redemptions (code, user_id, license_id)
  values (v_rec.code, v_user, v_lic);
  update public.promo_codes set uses = uses + 1 where code = v_rec.code;

  return jsonb_build_object(
    'ok', true, 'kind', 'license', 'game', v_game,
    'days', v_rec.license_days,
    'expires_at', (select expires_at from public.licenses where id = v_lic));
end;
$$;

-- ── 7. Права на вызов только авторизованным (внутри проверяется is_admin()) ─
revoke execute on function public.admin_grant_license(text, text, text) from public, anon;
revoke execute on function public.admin_revoke_license(text, text) from public, anon;
revoke execute on function public.admin_transfer_license(text, text, text) from public, anon;
revoke execute on function public.admin_list_licenses() from public, anon;
revoke execute on function public.admin_list_players() from public, anon;
revoke execute on function public.admin_list_orders() from public, anon;
revoke execute on function public.admin_mark_paid(uuid) from public, anon;
revoke execute on function public.admin_cancel_order(uuid, text) from public, anon;
revoke execute on function public.admin_refund_order(uuid, text) from public, anon;
revoke execute on function public.admin_totals(text) from public, anon;
revoke execute on function public.admin_daily_stats(integer, text) from public, anon;

grant execute on function public.admin_grant_license(text, text, text) to authenticated;
grant execute on function public.admin_revoke_license(text, text) to authenticated;
grant execute on function public.admin_transfer_license(text, text, text) to authenticated;
grant execute on function public.admin_list_licenses() to authenticated;
grant execute on function public.admin_list_players() to authenticated;
grant execute on function public.admin_list_orders() to authenticated;
grant execute on function public.admin_mark_paid(uuid) to authenticated;
grant execute on function public.admin_cancel_order(uuid, text) to authenticated;
grant execute on function public.admin_refund_order(uuid, text) to authenticated;
grant execute on function public.admin_totals(text) to authenticated;
grant execute on function public.admin_daily_stats(integer, text) to authenticated;
grant execute on function public.promo_redeem(text, text) to authenticated;
