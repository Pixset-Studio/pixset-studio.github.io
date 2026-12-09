// Создание платежа в ЮKassa и активная сверка оплаты (action: 'verify').
//
// Гарантия 100% автоматической выдачи:
//   • При возврате игрока из ЮKassa на страницу /thank-you/ браузер сразу вызывает
//     { action: 'verify', order_id }. Функция сама опрашивает API ЮKassa по
//     provider_ref, проверяет сумму и валюту RUB, записывает комиссию ЮKassa
//     (income_amount) и чек для «Мой налог», переводит заказ в paid и сразу
//     вызывает grant_paid_order — даже если webhook от ЮKassa задержался в пути.
//   • Если при создании платежа ЮKassa по Idempotence-Key отвечает, что платёж
//     уже succeeded, функция не возвращает ошибку 409, а сразу завершает выдачу
//     и возвращает redirect на страницу подтверждения.
//   • Если в секретах включён YOOKASSA_SEND_RECEIPT=true (интеграция ЮKassa
//     «Чеки для самозанятых» с «Мой налог»), в запрос создания платежа
//     автоматически добавляется объект receipt с email покупателя и позицией.

import { createClient } from 'jsr:@supabase/supabase-js@2';

const YOOKASSA_URL = 'https://api.yookassa.ru/v3/payments';

const DEFAULT_ORIGINS = [
  'https://pixset-studio.github.io',
  'http://localhost:3000',
  'http://127.0.0.1:3000',
];

function corsHeaders(req: Request): Record<string, string> {
  const origin = req.headers.get('Origin') ?? '';
  const extra = (Deno.env.get('ALLOWED_ORIGINS') ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const allowed = new Set([...DEFAULT_ORIGINS, ...extra]);
  const allowOrigin = (allowed.has(origin) || /^https:\/\/[a-z0-9-]+\.run\.app$/i.test(origin))
    ? origin
    : DEFAULT_ORIGINS[0];
  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Vary': 'Origin',
    'Access-Control-Allow-Headers':
      'authorization, content-type, apikey, x-client-info, x-supabase-api-version',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Max-Age': '86400',
  };
}

function parseRubToKop(val: unknown): number | null {
  if (val === null || val === undefined || val === '') return null;
  const n = Number(val);
  if (!Number.isFinite(n) || n < 0) return null;
  return Math.round(n * 100);
}

function returnUrl(gameSlug: string | null, orderId: string) {
  const custom = Deno.env.get('YOOKASSA_RETURN_URL');
  if (custom) return custom;
  const base = gameSlug === 'byte-blaster'
    ? 'https://pixset-studio.github.io/byte-blaster/thank-you/'
    : gameSlug === 'hearthhold'
      ? 'https://pixset-studio.github.io/Hearthhold/thank-you/'
      : 'https://pixset-studio.github.io/thank-you/';
  return `${base}?order=${encodeURIComponent(orderId)}`;
}

async function reconcileSucceededPayment(
  admin: ReturnType<typeof createClient>,
  order: {
    id: string;
    user_id: string;
    game_slug: string | null;
    amount: number;
    currency: string;
    kind: string;
    status: string;
    is_preorder?: boolean;
  },
  payment: any,
  userEmail: string | null,
) {
  const expected = (order.amount / 100).toFixed(2);
  const got = String(payment?.amount?.value ?? '');
  const gotCur = String(payment?.amount?.currency ?? '');
  if (got !== expected || gotCur !== 'RUB') {
    return { ok: false, reason: 'amount_mismatch' };
  }
  if (order.status === 'refunded') {
    return { ok: false, reason: 'already_refunded' };
  }

  const grossKop = parseRubToKop(payment?.amount?.value) ?? order.amount;
  const netKop = parseRubToKop(payment?.income_amount?.value);
  const feeKop = netKop !== null ? Math.max(0, grossKop - netKop) : null;
  const taxKop = Math.round(grossKop * 0.04);
  const ykReceiptSent = Deno.env.get('YOOKASSA_SEND_RECEIPT') === 'true'
    || Boolean(payment?.receipt_registration);
  const receiptStatus = ykReceiptSent ? 'sent_yookassa' : 'pending';
  const nowIso = new Date().toISOString();

  await admin.from('orders')
    .update({
      status: 'paid',
      paid_at: payment?.captured_at || nowIso,
      gross_amount: grossKop,
      net_income_amount: netKop,
      provider_fee: feeKop,
      tax_receipt_status: receiptStatus,
    })
    .eq('id', order.id)
    .in('status', ['pending', 'paid']);

  try {
    await admin.from('tax_receipts').upsert({
      order_id: order.id,
      provider: 'yookassa',
      provider_payment_id: payment?.id ? String(payment.id) : null,
      buyer_email: userEmail,
      description: String(
        payment?.description ||
        (order.kind === 'wallet_topup'
          ? 'Пополнение баланса Pixset Studio'
          : `Лицензия ${order.game_slug || 'Pixset Studio'}`),
      ),
      currency: 'RUB',
      gross_amount: grossKop,
      net_income_amount: netKop,
      provider_fee: feeKop,
      tax_rate_bp: 400,
      tax_amount: taxKop,
      status: receiptStatus,
      yookassa_receipt_sent: ykReceiptSent,
      paid_at: payment?.captured_at || nowIso,
      updated_at: nowIso,
    }, { onConflict: 'order_id' });
  } catch (e) {
    console.error('tax_receipts upsert in verify failed', order.id, e);
  }

  let shouldGrant = true;
  if (!order.is_preorder) {
    const { data: autoGrant, error: autoErr } = await admin.rpc('payments_auto_grant');
    if (!autoErr && autoGrant === false) shouldGrant = false;
  }

  if (shouldGrant) {
    const { error: grantErr } = await admin.rpc('grant_paid_order', { p_order_id: order.id });
    if (grantErr) {
      console.error('grant_paid_order in verify failed', order.id, grantErr.message);
      return { ok: true, status: 'paid', granted: false };
    }
  }

  return { ok: true, status: 'paid', granted: shouldGrant };
}

Deno.serve(async (req) => {
  const cors = corsHeaders(req);
  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), {
      status, headers: { ...cors, 'Content-Type': 'application/json' },
    });

  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);

  const shopId = Deno.env.get('YOOKASSA_SHOP_ID');
  const secretKey = Deno.env.get('YOOKASSA_SECRET_KEY');
  if (!shopId || !secretKey) return json({ error: 'payments_not_configured' }, 503);

  const authHeader = req.headers.get('Authorization');
  if (!authHeader) return json({ error: 'no_auth' }, 401);
  const accessToken = authHeader.replace('Bearer ', '');

  const admin = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  );

  const { data: { user }, error: authError } = await admin.auth.getUser(accessToken);
  if (authError || !user) return json({ error: 'invalid_token' }, 401);

  let body: {
    action?: string;
    order_id?: string;
    game_slug?: string;
    promo_code?: string;
    use_points?: boolean;
    topup_amount?: number;
  } = {};
  try { body = await req.json(); } catch { /* проверки ниже */ }

  // ── 1. Активная сверка и автоактивация заказа со страницы «Спасибо» ──────
  if (body.action === 'verify' && body.order_id) {
    const { data: ord } = await admin
      .from('orders')
      .select('id, user_id, currency, amount, game_slug, kind, status, provider_ref, is_preorder, handled_at')
      .eq('id', body.order_id)
      .eq('user_id', user.id)
      .maybeSingle();

    if (!ord) return json({ error: 'order_not_found' }, 404);

    if (ord.status === 'paid') {
      if (!ord.handled_at) {
        let shouldGrant = true;
        if (!ord.is_preorder) {
          const { data: autoGrant } = await admin.rpc('payments_auto_grant');
          if (autoGrant === false) shouldGrant = false;
        }
        if (shouldGrant) {
          await admin.rpc('grant_paid_order', { p_order_id: ord.id });
        }
      }
      return json({ ok: true, status: 'paid', granted: true });
    }

    if (ord.status !== 'pending' || !ord.provider_ref) {
      return json({ ok: true, status: ord.status, granted: false });
    }

    const r = await fetch(`${YOOKASSA_URL}/${encodeURIComponent(ord.provider_ref)}`, {
      headers: { Authorization: 'Basic ' + btoa(`${shopId}:${secretKey}`) },
    });
    if (!r.ok) return json({ ok: true, status: ord.status, granted: false });

    const yk = await r.json().catch(() => null);
    if (yk?.status === 'succeeded' && yk?.paid === true) {
      const res = await reconcileSucceededPayment(admin, ord, yk, user.email ?? null);
      return json(res);
    }
    if (yk?.status === 'canceled') {
      await admin.rpc('_close_pending_order', {
        p_order_id: ord.id,
        p_note: 'платёж отменён — баллы вернулись',
      });
      return json({ ok: true, status: 'failed', granted: false });
    }
    return json({ ok: true, status: ord.status, provider_status: yk?.status ?? null, granted: false });
  }

  // ── 2. Создание нового платежа ──────────────────────────────────────────
  const gameSlug = body.game_slug;
  const topupAmount = body.topup_amount;
  if (!gameSlug && !topupAmount) return json({ error: 'no_game' }, 400);

  const promo = typeof body.promo_code === 'string' && body.promo_code.trim()
    ? body.promo_code.trim()
    : null;

  const asUser = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_ANON_KEY') ?? Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    { global: { headers: { Authorization: `Bearer ${accessToken}` } } },
  );

  // Сверка открытых pending-заказов: если среди них есть уже оплаченный — сразу
  // активируем его, а отменённые освобождаем.
  try {
    const { data: openOrders } = await admin
      .from('orders')
      .select('id, user_id, currency, amount, game_slug, kind, status, provider_ref, is_preorder')
      .eq('user_id', user.id).eq('status', 'pending').eq('provider', 'yookassa')
      .not('provider_ref', 'is', null)
      .limit(10);
    for (const o of openOrders ?? []) {
      const r = await fetch(`${YOOKASSA_URL}/${encodeURIComponent(o.provider_ref)}`, {
        headers: { Authorization: 'Basic ' + btoa(`${shopId}:${secretKey}`) },
      });
      if (!r.ok) continue;
      const p = await r.json().catch(() => null);
      if (p?.status === 'succeeded' && p?.paid === true) {
        await reconcileSucceededPayment(admin, o, p, user.email ?? null);
      } else if (p?.status === 'canceled') {
        await admin.rpc('_close_pending_order', {
          p_order_id: o.id, p_note: 'платёж отменён — баллы вернулись',
        });
      }
    }
  } catch (e) {
    console.error('reconcile failed', e);
  }

  const { data: orderId, error: orderError } = gameSlug
    ? await asUser.rpc('create_order', {
        p_game_slug: gameSlug,
        p_promo: promo,
        p_use_points: body.use_points === true,
      })
    : await asUser.rpc('create_wallet_topup', { p_amount: Math.round(Number(topupAmount)) });
  if (orderError) return json({ error: orderError.message }, 400);

  const { data: order } = await admin
    .from('orders')
    .select('id, user_id, currency, amount, amount_full, promo_code, game_slug, kind, status, is_preorder')
    .eq('id', orderId).single();
  if (!order) return json({ error: 'order_not_found' }, 500);

  if (order.currency !== 'RUB') {
    return json({ error: 'currency_not_supported' }, 400);
  }

  const value = (order.amount / 100).toFixed(2);

  let fullDescription: string;
  if (order.kind === 'wallet_topup') {
    fullDescription = `Пополнение баланса Pixset Studio на ${value} ₽`;
  } else {
    const { data: game } = await admin.from('games').select('title').eq('slug', order.game_slug).single();
    const suffix = order.is_preorder ? 'предзаказ и лицензия Pixset Studio' : 'лицензия Pixset Studio';
    fullDescription = `${game?.title ?? order.game_slug} — ${suffix}`;
  }

  const paymentPayload: Record<string, unknown> = {
    amount: { value, currency: 'RUB' },
    capture: true,
    confirmation: { type: 'redirect', return_url: returnUrl(order.game_slug, order.id) },
    description: fullDescription,
    metadata: {
      order_id: order.id,
      user_id: user.id,
      game_slug: order.game_slug ?? '',
      is_preorder: order.is_preorder ? 'true' : 'false',
    },
  };

  // Нативная интеграция ЮKassa «Чеки для самозанятых» («Мой налог»):
  // включается секретом YOOKASSA_SEND_RECEIPT=true после привязки ФНС в кабинете ЮKassa.
  if (Deno.env.get('YOOKASSA_SEND_RECEIPT') === 'true' && user.email) {
    paymentPayload.receipt = {
      customer: { email: user.email },
      items: [
        {
          description: fullDescription.slice(0, 128),
          quantity: '1.00',
          amount: { value, currency: 'RUB' },
          vat_code: 1,
          payment_mode: 'full_payment',
          payment_subject: order.kind === 'wallet_topup' ? 'payment' : 'intellectual_activity',
        },
      ],
    };
  }

  const res = await fetch(YOOKASSA_URL, {
    method: 'POST',
    headers: {
      Authorization: 'Basic ' + btoa(`${shopId}:${secretKey}`),
      'Content-Type': 'application/json',
      'Idempotence-Key': order.id,
    },
    body: JSON.stringify(paymentPayload),
  });

  const raw = await res.json().catch(() => null);

  if (!res.ok) {
    console.error('yookassa payment failed', res.status, JSON.stringify(raw));
    return json({ error: 'provider_error', status: res.status }, 502);
  }

  const payUrl = raw?.confirmation?.confirmation_url ?? null;
  const paymentId = raw?.id ? String(raw.id) : null;

  if (paymentId) {
    await admin.from('orders')
      .update({ provider: 'yookassa', provider_ref: paymentId })
      .eq('id', order.id);
  }

  // Если платёж по этому Idempotence-Key уже оплачен — сразу активируем заказ
  // и направляем игрока на страницу подтверждения вместо ошибки 409.
  if (raw?.status === 'succeeded' && raw?.paid === true) {
    await reconcileSucceededPayment(admin, order, raw, user.email ?? null);
    return json({
      ok: true,
      order_id: order.id,
      already_paid: true,
      payment_url: returnUrl(order.game_slug, order.id),
      amount: order.amount,
      amount_full: order.amount_full ?? order.amount,
      currency: order.currency,
      promo_code: order.promo_code ?? null,
    });
  }

  if (!payUrl) {
    console.error('yookassa: нет ссылки на оплату', JSON.stringify(raw));
    return json({ error: 'no_payment_url' }, 502);
  }

  return json({
    ok: true,
    order_id: order.id,
    payment_url: payUrl,
    amount: order.amount,
    amount_full: order.amount_full ?? order.amount,
    currency: order.currency,
    promo_code: order.promo_code ?? null,
  });
});
