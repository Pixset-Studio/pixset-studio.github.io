// Приём уведомлений об оплате от ЮKassa.
//
// Безопасность:
//   • Из уведомления берётся только id платежа, а настоящий статус, сумма,
//     валюта (строго RUB) и сумма к зачислению после комиссии (income_amount)
//     запрашиваются напрямую у API ЮKassa секретным ключом.
//   • Переход статуса заказа допускается только pending -> paid (повторное
//     уведомление не может вернуть refunded обратно в paid).
//
// Автовыдача и предзаказы:
//   • Предзаказы (order.is_preorder = true) всегда выдают лицензию немедленно.
//   • Обычные покупки и пополнения выдаются сразу при payments_auto_grant = true.
//
// Налоги (НПД / «Мой налог»):
//   • Из ответа ЮKassa сохраняются gross_amount (полная оплата покупателя — база
//     налога 4% по ст. 8 422-ФЗ), net_income_amount (фактическая сумма к
//     зачислению после комиссии из payment.income_amount) и provider_fee.
//   • Запись сохраняется в public.tax_receipts; при наличии секрета
//     TAX_RECEIPT_WEBHOOK_URL отправляется подписанный HMAC-SHA256 вебхук.

import { createClient } from 'jsr:@supabase/supabase-js@2';

const API = 'https://api.yookassa.ru/v3/payments/';

const OK = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status, headers: { 'Content-Type': 'application/json' },
  });

function parseRubToKop(val: unknown): number | null {
  if (val === null || val === undefined || val === '') return null;
  const n = Number(val);
  if (!Number.isFinite(n) || n < 0) return null;
  return Math.round(n * 100);
}

/**
 * Проверяет, что URL внешнего налогового вебхука использует HTTPS и не ведёт
 * на локальные или приватные адреса (защита от SSRF).
 */
function isSafePublicHttpsUrl(raw: string): boolean {
  try {
    const u = new URL(raw);
    if (u.protocol !== 'https:') return false;
    const h = u.hostname.toLowerCase();
    if (
      h === 'localhost' ||
      h.endsWith('.local') ||
      h.endsWith('.internal') ||
      h === '127.0.0.1' ||
      h === '0.0.0.0' ||
      h === '::1' ||
      /^10\./.test(h) ||
      /^192\.168\./.test(h) ||
      /^169\.254\./.test(h) ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(h)
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

async function signHmacSha256(secret: string, payload: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(payload));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

async function recordTaxReceipt(
  supabase: ReturnType<typeof createClient>,
  order: { id: string; user_id: string; game_slug: string | null; amount: number; kind: string; is_preorder?: boolean },
  payment: any,
  mode: 'paid' | 'refunded',
) {
  const grossKop = parseRubToKop(payment?.amount?.value) ?? order.amount;
  const netKop = parseRubToKop(payment?.income_amount?.value);
  const feeKop = netKop !== null ? Math.max(0, grossKop - netKop) : null;
  const taxKop = Math.round(grossKop * 0.04); // 4% НПД с физлиц по 422-ФЗ (от полной суммы оплаты)
  const ykReceiptSent = Deno.env.get('YOOKASSA_SEND_RECEIPT') === 'true'
    || Boolean(payment?.receipt_registration);

  let buyerEmail: string | null = null;
  try {
    const { data: u } = await supabase.auth.admin.getUserById(order.user_id);
    buyerEmail = u?.user?.email ?? null;
  } catch { /* ignore */ }

  const desc = String(
    payment?.description ||
    (order.kind === 'wallet_topup'
      ? 'Пополнение баланса Pixset Studio'
      : `Лицензия ${order.game_slug || 'Pixset Studio'}`),
  );

  let receiptStatus = mode === 'refunded'
    ? 'canceled'
    : (ykReceiptSent ? 'sent_yookassa' : 'pending');

  const nowIso = new Date().toISOString();
  await supabase.from('orders').update({
    gross_amount: grossKop,
    net_income_amount: netKop,
    provider_fee: feeKop,
    tax_receipt_status: receiptStatus,
  }).eq('id', order.id);

  const webhookUrl = (Deno.env.get('TAX_RECEIPT_WEBHOOK_URL') ?? '').trim();
  const webhookSecret = (Deno.env.get('TAX_RECEIPT_WEBHOOK_SECRET') ?? '').trim();
  let webhookDispatchedAt: string | null = null;
  let lastError: string | null = null;
  let externalReceiptId: string | null = null;
  let externalReceiptUrl: string | null = null;

  if (webhookUrl && isSafePublicHttpsUrl(webhookUrl)) {
    try {
      const bodyStr = JSON.stringify({
        event: mode === 'refunded' ? 'tax_receipt.canceled' : 'tax_receipt.created',
        order_id: order.id,
        provider: 'yookassa',
        provider_payment_id: String(payment?.id ?? ''),
        buyer_email: buyerEmail,
        description: desc,
        currency: 'RUB',
        gross_kop: grossKop,
        gross_rub: (grossKop / 100).toFixed(2),
        net_income_kop: netKop,
        net_income_rub: netKop !== null ? (netKop / 100).toFixed(2) : null,
        provider_fee_kop: feeKop,
        provider_fee_rub: feeKop !== null ? (feeKop / 100).toFixed(2) : null,
        tax_rate_percent: 4,
        tax_4pct_kop: taxKop,
        tax_4pct_rub: (taxKop / 100).toFixed(2),
        paid_at: payment?.captured_at || payment?.created_at || nowIso,
      });
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (webhookSecret) {
        headers['X-Pixset-Signature'] = await signHmacSha256(webhookSecret, bodyStr);
      }
      const whRes = await fetch(webhookUrl, { method: 'POST', headers, body: bodyStr });
      webhookDispatchedAt = new Date().toISOString();
      if (whRes.ok) {
        const whJson = await whRes.json().catch(() => null);
        if (whJson?.fns_receipt_id) externalReceiptId = String(whJson.fns_receipt_id);
        if (whJson?.fns_receipt_url) externalReceiptUrl = String(whJson.fns_receipt_url);
        if (mode !== 'refunded') {
          receiptStatus = externalReceiptId ? 'registered' : 'webhook_sent';
        }
      } else {
        lastError = `webhook_http_${whRes.status}`;
      }
    } catch (e) {
      lastError = e instanceof Error ? e.message : 'webhook_error';
    }
  }

  await supabase.from('tax_receipts').upsert({
    order_id: order.id,
    provider: 'yookassa',
    provider_payment_id: payment?.id ? String(payment.id) : null,
    buyer_email: buyerEmail,
    description: desc,
    currency: 'RUB',
    gross_amount: grossKop,
    net_income_amount: netKop,
    provider_fee: feeKop,
    tax_rate_bp: 400,
    tax_amount: taxKop,
    status: receiptStatus,
    fns_receipt_id: externalReceiptId,
    fns_receipt_url: externalReceiptUrl,
    yookassa_receipt_sent: ykReceiptSent,
    webhook_dispatched_at: webhookDispatchedAt,
    last_error: lastError,
    paid_at: mode === 'paid' ? (payment?.captured_at || nowIso) : undefined,
    canceled_at: mode === 'refunded' ? nowIso : null,
    updated_at: nowIso,
  }, { onConflict: 'order_id' });

  if (externalReceiptId || receiptStatus !== 'pending') {
    await supabase.from('orders').update({
      tax_receipt_status: receiptStatus,
      tax_receipt_id: externalReceiptId,
      tax_receipt_url: externalReceiptUrl,
    }).eq('id', order.id);
  }
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return OK({ error: 'method_not_allowed' }, 405);

  const shopId = Deno.env.get('YOOKASSA_SHOP_ID');
  const secretKey = Deno.env.get('YOOKASSA_SECRET_KEY');
  if (!shopId || !secretKey) return OK({ error: 'not_configured' }, 503);

  let notice: any = null;
  try { notice = await req.json(); } catch { return OK({ error: 'bad_json' }, 400); }

  const paymentId = notice?.object?.id ? String(notice.object.id) : null;
  const event = String(notice?.event ?? '');

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  );

  if (!paymentId) {
    await supabase.from('payment_events').insert({
      provider: 'yookassa', event_type: event || null,
      matched: false, payload: notice ?? {},
    });
    return OK({ ok: true, matched: false });
  }

  // Единственный источник правды — ответ ЮKassa, а не присланное тело.
  const check = await fetch(API + encodeURIComponent(paymentId), {
    headers: { Authorization: 'Basic ' + btoa(`${shopId}:${secretKey}`) },
  });
  const payment = await check.json().catch(() => null);

  if (!check.ok || !payment) {
    console.error('yookassa: платёж не подтверждён', paymentId, check.status);
    await supabase.from('payment_events').insert({
      provider: 'yookassa', event_type: event || null,
      matched: false, payload: { notice, check_status: check.status },
    });
    return OK({ ok: true, verified: false });
  }

  const status = String(payment.status ?? '');
  const paid = status === 'succeeded' && payment.paid === true;
  const canceled = status === 'canceled';
  const refunded = !canceled && Number(payment?.refunded_amount?.value ?? 0) > 0;

  let order: {
    id: string;
    user_id: string;
    game_slug: string | null;
    amount: number;
    promo_code: string | null;
    kind: string;
    status: string;
    is_preorder: boolean;
  } | null = null;
  const orderId = payment?.metadata?.order_id ? String(payment.metadata.order_id) : null;
  const ORDER_FIELDS = 'id, user_id, game_slug, amount, promo_code, kind, status, is_preorder';

  if (orderId) {
    const { data } = await supabase
      .from('orders').select(ORDER_FIELDS).eq('id', orderId).maybeSingle();
    order = data ?? null;
  }
  if (!order) {
    const { data } = await supabase
      .from('orders').select(ORDER_FIELDS)
      .eq('provider_ref', paymentId).maybeSingle();
    order = data ?? null;
  }

  await supabase.from('payment_events').insert({
    provider: 'yookassa',
    event_type: event || status || null,
    order_id: order?.id ?? null,
    matched: !!order,
    payload: payment,
  });

  if (!order) return OK({ ok: true, matched: false });

  if (paid && !refunded) {
    const expected = (order.amount / 100).toFixed(2);
    const got = String(payment?.amount?.value ?? '');
    const gotCurrency = String(payment?.amount?.currency ?? '');
    if (got !== expected || gotCurrency !== 'RUB') {
      console.error('yookassa: сумма или валюта не совпала', order.id, got, gotCurrency, 'ожидалось', expected, 'RUB');
      return OK({ ok: true, amount_mismatch: true });
    }

    // Не позволяем повторному succeeded-уведомлению переписать уже возвращённый заказ.
    if (order.status === 'refunded') {
      return OK({ ok: true, already_refunded: true });
    }

    if (order.status === 'pending') {
      await supabase.from('orders')
        .update({ status: 'paid', paid_at: new Date().toISOString() })
        .eq('id', order.id)
        .eq('status', 'pending');
    }

    try { await recordTaxReceipt(supabase, order, payment, 'paid'); }
    catch (e) { console.error('tax receipt record failed', order.id, e); }

    // Предзаказы всегда сразу выдают лицензию на аккаунт.
    // Обычные заказы и пополнения — согласно настройке payments_auto_grant (по умолчанию true).
    if (!order.is_preorder) {
      const { data: autoGrant, error: autoErr } = await supabase.rpc('payments_auto_grant');
      if (autoErr) {
        console.error('payments_auto_grant check failed', order.id, autoErr.message);
      } else if (autoGrant === false) {
        return OK({ ok: true, paid: true, granted: false, awaiting_manual_confirm: true });
      }
    }

    const { error: grantErr } = await supabase.rpc('grant_paid_order', { p_order_id: order.id });
    if (grantErr) {
      console.error('grant_paid_order failed', order.id, grantErr.message);
      return OK({ ok: true, granted: false, grant_error: grantErr.message });
    }

    return OK({ ok: true, granted: true, is_preorder: !!order.is_preorder });
  }

  if (canceled) {
    const { error: closeErr } = await supabase.rpc('_close_pending_order', {
      p_order_id: order.id,
      p_note: 'платёж отменён — баллы вернулись',
    });
    if (closeErr) console.error('_close_pending_order failed', order.id, closeErr.message);
    return OK({ ok: true, canceled: true });
  }

  if (refunded) {
    await supabase.from('orders').update({ status: 'refunded' }).eq('id', order.id);
    try { await recordTaxReceipt(supabase, order, payment, 'refunded'); }
    catch (e) { console.error('tax receipt refund record failed', order.id, e); }

    const { error: revokeErr } = await supabase.rpc('revoke_paid_order', { p_order_id: order.id });
    if (revokeErr) console.error('revoke_paid_order failed', order.id, revokeErr.message);

    return OK({ ok: true, revoked: true });
  }

  return OK({ ok: true, ignored: status });
});
