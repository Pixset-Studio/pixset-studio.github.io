-- ============================================================================
--  ИСПРАВЛЕНИЕ ПРОМОКОДОВ: record "v_chk" has no field "reason"
--
--  create_order забирал результат _promo_check в переменную типа record
--  (select * into v_chk ...) и потом читал v_chk.reason / v_chk.rec. Для
--  функции с OUT-параметрами, один из которых составного типа (rec), это
--  ненадёжно и падало с «record "v_chk" has no field "reason"» при покупке
--  с промокодом.
--
--  Теперь поля забираются явно и по именам (select c.reason, c.rec into
--  v_reason, v_rec ...), без промежуточного record. Заодно _promo_check
--  пересоздаётся в эталонном виде, чтобы живая функция точно совпадала с
--  репозиторием.
--
--  Идемпотентна: вставить целиком в Supabase -> SQL Editor -> Run.
-- ============================================================================

drop function if exists public._promo_check(text, text, uuid);

create or replace function public._promo_check(
  p_code text, p_game_slug text, p_user uuid, out reason text, out rec public.promo_codes
)
language plpgsql
security definer
set search_path to 'public'
as $$
declare
  v_mine integer;
begin
  reason := null;
  select * into rec from public.promo_codes where code = upper(btrim(p_code));
  if not found then reason := 'not_found'; return; end if;

  if not rec.active then reason := 'inactive'; return; end if;
  if rec.starts_at is not null and now() < rec.starts_at then reason := 'not_started'; return; end if;
  if rec.expires_at is not null and now() > rec.expires_at then reason := 'expired'; return; end if;
  if rec.max_uses is not null and rec.uses >= rec.max_uses then reason := 'used_up'; return; end if;
  if rec.game_slug is not null and rec.game_slug is distinct from p_game_slug then
    reason := 'wrong_game'; return;
  end if;

  select count(*) into v_mine from public.promo_redemptions
   where code = rec.code and user_id = p_user;
  if v_mine >= rec.per_user_limit then reason := 'already_used'; return; end if;
end;
$$;

revoke execute on function public._promo_check(text, text, uuid) from public, anon, authenticated;

-- create_order: та же логика, что в 0032, только с исправленным чтением промокода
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
begin
  perform public.assert_not_banned();
  if v_user is null then raise exception 'not_authenticated'; end if;

  -- Один игрок + одна игра = один поток. Два одновременных нажатия «Купить»
  -- (двойной клик, две вкладки) выстраиваются в очередь, а не плодят заказы.
  perform pg_advisory_xact_lock(hashtextextended('order:' || v_user::text || ':' || p_game_slug, 0));

  select currency into v_currency from public.profiles where id = v_user;
  v_currency := coalesce(v_currency, 'USD');

  select * into v_game from public.games where slug = p_game_slug and is_published;
  if not found then raise exception 'game_not_found'; end if;

  if exists (select 1 from public.licenses
              where user_id = v_user and game_slug = p_game_slug and revoked_at is null
                and (expires_at is null or expires_at > now())) then
    raise exception 'already_owned';
  end if;

  -- Оплата уже прошла, а выдача ждёт (ручное подтверждение или задержка
  -- вебхука). Вторая оплата за ту же игру — это деньги на ветер.
  if exists (select 1 from public.orders
              where user_id = v_user and game_slug = p_game_slug and kind = 'purchase'
                and status = 'paid' and handled_at is null) then
    raise exception 'Оплата за эту игру уже прошла и ждёт подтверждения. Платить ещё раз не нужно — если игра не откроется в течение часа, напишите в поддержку.';
  end if;

  -- Совсем старые незавершённые заказы закрываем и возвращаем баллы.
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

  -- Баллы, уже зарезервированные прежним заказом, снова доступны для пересчёта.
  select coalesce(balance, 0) into v_points_bal from public.points where user_id = v_user;
  v_points_bal := coalesce(v_points_bal, 0) + case when v_has_pending then coalesce(v_old_points, 0) else 0 end;

  if p_use_points and v_points_bal > 0 then
    v_points_use := least(v_points_bal, greatest(0, v_amount - 100));
  end if;
  v_amount := v_amount - v_points_use;

  if v_has_pending then
    if v_old_ref is not null then
      -- Платёж по этому заказу уже создан в ЮKassa: сумму менять нельзя, а второй
      -- параллельный платёж открывать опасно — оплатят оба.
      if v_amount = v_old_amount and v_points_use = coalesce(v_old_points, 0) then
        return v_id;                    -- та же сумма: отдаём тот же заказ и тот же платёж
      end if;
      raise exception 'У вас уже открыт платёж за эту игру на другую сумму. Завершите его или дождитесь, пока он будет отменён, — потом можно оформить заново.';
    end if;

    v_delta := v_points_use - coalesce(v_old_points, 0);
    if v_delta <> 0 then
      update public.points set balance = balance - v_delta, updated_at = now() where user_id = v_user;
    end if;
    update public.orders
       set amount = v_amount, amount_full = v_full, promo_code = v_code, sale_id = v_sale,
           currency = v_currency, provider = 'yookassa', points_used = v_points_use
     where id = v_id;
    return v_id;
  end if;

  if v_points_use > 0 then
    update public.points set balance = balance - v_points_use, updated_at = now() where user_id = v_user;
  end if;

  insert into public.orders
    (user_id, game_slug, kind, provider, amount, amount_full, currency, status, promo_code, sale_id, points_used)
  values
    (v_user, p_game_slug, 'purchase', 'yookassa', v_amount, v_full, v_currency, 'pending', v_code, v_sale, v_points_use)
  returning id into v_id;

  return v_id;
end;
$$;

revoke execute on function public.create_order(text, text, boolean) from public, anon;
grant  execute on function public.create_order(text, text, boolean) to authenticated;
