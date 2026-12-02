-- Pixset Studio: 0035 — Управление играми магазина, режим «Анонс» и вкладки игр.
--
-- Добавляет в каталог игр поля для редактирования витрины прямо из админки:
--   - режим «Анонс» (is_announcement): игра видна в магазине без цены, с надписью
--     «Скоро» (soon), кварталом года (quarter) или конкретной датой (date);
--   - перевод подзаголовка, ссылку на страницу игры, список особенностей и порядок;
--   - таблицу вкладок игр (game_tabs) для управления ссылками игр в шапке сайта;
--   - безопасные admin_* RPC-функции (security definer + public.is_admin()).
--
-- Применить: Supabase → SQL Editor → выполнить целиком.

-- ── 1. Расширение каталога игр ──────────────────────────────────────────────
alter table public.games
  add column if not exists tagline_en           text,
  add column if not exists page_url             text,
  add column if not exists features_ru          jsonb not null default '[]'::jsonb,
  add column if not exists features_en          jsonb not null default '[]'::jsonb,
  add column if not exists is_announcement      boolean not null default false,
  add column if not exists announcement_mode    text not null default 'soon',
  add column if not exists announcement_quarter smallint not null default 1,
  add column if not exists announcement_year    integer not null default 2026,
  add column if not exists announcement_date    date,
  add column if not exists sort_order           integer not null default 0;

alter table public.games
  drop constraint if exists games_announcement_mode_chk,
  add constraint games_announcement_mode_chk
    check (announcement_mode in ('soon', 'quarter', 'date')),
  drop constraint if exists games_announcement_quarter_chk,
  add constraint games_announcement_quarter_chk
    check (announcement_quarter between 1 and 4),
  drop constraint if exists games_page_url_chk,
  add constraint games_page_url_chk
    check (page_url is null or page_url ~ '^/[^/]' or page_url ~ '^https://');

update public.games
   set page_url = coalesce(page_url, '/byte-blaster/buy/'),
       tagline_en = coalesce(tagline_en, 'Hack the GRID network'),
       sort_order = 0
 where slug = 'byte-blaster';

insert into public.games (
  slug, title, tagline, tagline_en, icon_url, cover_url, page_url,
  price_rub, price_usd, is_published, is_announcement,
  announcement_mode, announcement_quarter, announcement_year, sort_order
)
values (
  'hearthhold',
  'Hearthhold',
  'Атмосферный симулятор колонии в живом воксельном 3D-мире',
  'An atmospheric colony survival simulator in a living 3D voxel world',
  '/Hearthhold/assets/logo.png',
  '/Hearthhold/assets/logo-cover.jpg',
  '/Hearthhold/',
  null,
  null,
  true,
  true,
  'soon',
  2,
  2026,
  1
)
on conflict (slug) do update set
  icon_url  = coalesce(public.games.icon_url, excluded.icon_url),
  cover_url = coalesce(public.games.cover_url, excluded.cover_url),
  page_url  = coalesce(public.games.page_url, excluded.page_url);

-- ── 2. Вкладки игр в шапке сайта ────────────────────────────────────────────
create table if not exists public.game_tabs (
  id          text primary key,
  label       text not null,
  href        text not null,
  game_slug   text references public.games(slug) on delete set null,
  icon_url    text,
  visible     boolean not null default true,
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now(),
  constraint game_tabs_href_chk check (href ~ '^/[^/]' or href ~ '^https://')
);

alter table public.game_tabs enable row level security;

drop policy if exists "game_tabs are public" on public.game_tabs;
create policy "game_tabs are public" on public.game_tabs
  for select using (visible or public.is_admin());

insert into public.game_tabs (id, label, href, game_slug, icon_url, visible, sort_order)
values
  ('byte-blaster', 'Byte Blaster', '/byte-blaster/', 'byte-blaster', '/byte-blaster/assets/logo.png', true, 0),
  ('hearthhold',   'Hearthhold',   '/Hearthhold/',   'hearthhold',   '/Hearthhold/assets/logo.png',   true, 1)
on conflict (id) do nothing;

-- ── 3. Админские функции управления играми ──────────────────────────────────
create or replace function public.admin_games_list()
returns setof public.games
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  return query
    select * from public.games
    order by sort_order asc, created_at asc;
end;
$$;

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
  p_sort_order           integer default 0
)
returns public.games
language plpgsql
security definer
set search_path = public
as $$
declare
  v_slug text := lower(trim(coalesce(p_slug, '')));
  v_row  public.games;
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
    price_rub, price_usd, is_published, is_announcement,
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
    coalesce(p_is_announcement, false),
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

create or replace function public.admin_game_delete(p_slug text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  delete from public.games where slug = lower(trim(p_slug));
end;
$$;

-- ── 4. Админские функции управления вкладками игр ───────────────────────────
create or replace function public.admin_game_tabs_list()
returns setof public.game_tabs
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  return query
    select * from public.game_tabs
    order by sort_order asc, created_at asc;
end;
$$;

create or replace function public.admin_game_tab_save(
  p_id         text,
  p_label      text,
  p_href       text,
  p_game_slug  text default null,
  p_icon_url   text default null,
  p_visible    boolean default true,
  p_sort_order integer default 0
)
returns public.game_tabs
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id  text := lower(trim(coalesce(p_id, '')));
  v_row public.game_tabs;
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  if v_id = '' then raise exception 'tab id required'; end if;
  if trim(coalesce(p_label, '')) = '' then raise exception 'label required'; end if;

  insert into public.game_tabs (id, label, href, game_slug, icon_url, visible, sort_order)
  values (
    v_id,
    trim(p_label),
    trim(p_href),
    nullif(trim(coalesce(p_game_slug, '')), ''),
    nullif(trim(coalesce(p_icon_url, '')), ''),
    coalesce(p_visible, true),
    coalesce(p_sort_order, 0)
  )
  on conflict (id) do update set
    label      = excluded.label,
    href       = excluded.href,
    game_slug  = excluded.game_slug,
    icon_url   = excluded.icon_url,
    visible    = excluded.visible,
    sort_order = excluded.sort_order
  returning * into v_row;

  return v_row;
end;
$$;

create or replace function public.admin_game_tab_delete(p_id text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  delete from public.game_tabs where id = lower(trim(p_id));
end;
$$;

create or replace function public.admin_game_tabs_reorder(p_ids text[])
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  i integer;
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  if p_ids is null then return; end if;
  for i in 1..array_length(p_ids, 1) loop
    update public.game_tabs set sort_order = i - 1 where id = p_ids[i];
  end loop;
end;
$$;

revoke execute on function public.admin_games_list() from public, anon;
revoke execute on function public.admin_game_save(text, text, text, text, text, text, text, integer, integer, boolean, boolean, text, smallint, integer, date, jsonb, jsonb, integer) from public, anon;
revoke execute on function public.admin_game_delete(text) from public, anon;
revoke execute on function public.admin_game_tabs_list() from public, anon;
revoke execute on function public.admin_game_tab_save(text, text, text, text, text, boolean, integer) from public, anon;
revoke execute on function public.admin_game_tab_delete(text) from public, anon;
revoke execute on function public.admin_game_tabs_reorder(text[]) from public, anon;

grant execute on function public.admin_games_list() to authenticated;
grant execute on function public.admin_game_save(text, text, text, text, text, text, text, integer, integer, boolean, boolean, text, smallint, integer, date, jsonb, jsonb, integer) to authenticated;
grant execute on function public.admin_game_delete(text) to authenticated;
grant execute on function public.admin_game_tabs_list() to authenticated;
grant execute on function public.admin_game_tab_save(text, text, text, text, text, boolean, integer) to authenticated;
grant execute on function public.admin_game_tab_delete(text) to authenticated;
grant execute on function public.admin_game_tabs_reorder(text[]) to authenticated;
