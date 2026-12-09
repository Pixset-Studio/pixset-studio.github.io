// Приём уведомлений об оплате от Lava.top.
//
// Безопасность:
//   • Basic-аутентификация с константным временем сравнения (safeEqual).
//   • Защита от перезаписи уже возвращённого заказа (pending -> paid).
//   • Проверка суммы платежа, если она передана в вебхуке.
//   • Выдача и отзыв выполняются через единые транзакционные RPC
//     grant_paid_order и revoke_paid_order.

import { createClient } from 'jsr:@supabase/supabase-js@2';

const OK = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status, headers: { 'Content-Type': 'application/json' },
  });

function safeEqual(a: string, b: string) {
  const ab = new TextEncoder().encode(a);
  const bb = new TextEncoder().encode(b);
  if (ab.length !== bb.length) return false;
  let diff = 0;
  for (let i = 0; i < ab.length; i++) diff |= ab[i] ^ bb[i];
  return diff === 0;
}

function authorized(req: Request) {
  const user = Deno.env.get('LAVA_WEBHOOK_USER') ?? '';
  const pass = Deno.env.get('LAVA_WEBHOOK_PASS') ?? '';
  if (!user || pass.length < 8) return false;

  const header = req.headers.get('Authorization') ?? '';
  if (!header.startsWith('Basic ')) return false;

  let decoded = '';
  try { decoded = atob(header.slice(6)); } catch { return false; }

  const i = decoded.indexOf(':');
  if (i === -1) return false;
  return safeEqual(decoded.slice(0, i), user) && safeEqual(decoded.slice(i + 1), pass);
}

function pick(obj: unknown, paths: string[]): string | null {
  for (const path of paths) {
    let cur: any = obj;
    for (const part of path.split('.')) {
      if (cur && typeof cur === 'object' && part in cur) cur = cur[part];
      else { cur = null; break; }
    }
    if (typeof cur === 'string' && cur) return cur;
    if (typeof cur === 'number') return String(cur);
  }
  return null;
}

const UUID_RE = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;

Deno.serve(async (req) => {
  if (req.method !== 'POST') return OK({ error: 'method_not_allowed' }, 405);
  if (!authorized(req)) return OK({ error: 'unauthorized' }, 401);

  let payload: Record<string, unknown> = {};
  try { payload = await req.json(); } catch { return OK({ error: 'bad_json' }, 400); }

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  );

  let orderId = pick(payload, [
    'clientUtm.utm_content', 'clientUtm.utmContent', 'utm_content',
    'orderId', 'order_id', 'clientUtm.orderId', 'customFields.orderId',
    'additionalFields.orderId', 'metadata.orderId', 'buyer.orderId', 'comment',
  ]);
  if (!orderId) {
    const m = JSON.stringify(payload).match(UUID_RE);
    if (m) orderId = m[0];
  }

  const status = (pick(payload, ['status', 'eventType', 'event', 'state']) ?? '').toLowerCase();
  const email = pick(payload, ['buyer.email', 'email', 'clientEmail', 'buyerEmail']);

  const paid = /success|paid|completed|subscription-active/.test(status);
  const refunded = /refund|cancel|charge-?back/.test(status);

  let order: { id: string; user_id: string; game_slug: string | null; amount: number; status: string } | null = null;
  const ORDER_FIELDS = 'id, user_id, game_slug, amount, status';

  if (orderId && UUID_RE.test(orderId)) {
    const { data } = await supabase
      .from('orders').select(ORDER_FIELDS).eq('id', orderId).maybeSingle();
    order = data ?? null;
  }
  if (!order && email) {
    const { data: users } = await supabase.auth.admin.listUsers();
    const user = users?.users?.find((u) => (u.email ?? '').toLowerCase() === email.toLowerCase());
    if (user) {
      const { data } = await supabase
        .from('orders').select(ORDER_FIELDS)
        .eq('user_id', user.id).eq('status', 'pending')
        .order('created_at', { ascending: false }).limit(1).maybeSingle();
      order = data ?? null;
    }
  }

  await supabase.from('payment_events').insert({
    provider: 'lava',
    event_type: status || null,
    order_id: order?.id ?? null,
    matched: !!order,
    payload,
  });

  if (!order) {
    return OK({ ok: true, matched: false });
  }

  if (paid && !refunded) {
    if (order.status === 'refunded') {
      return OK({ ok: true, already_refunded: true });
    }

    const rawAmount = pick(payload, ['amount', 'amountTotal', 'sum', 'price']);
    if (rawAmount !== null) {
      const gotCents = Math.round(Number(rawAmount) * 100);
      if (Number.isFinite(gotCents) && gotCents > 0 && gotCents < order.amount) {
        console.error('lava: сумма меньше ожидаемой', order.id, gotCents, order.amount);
        return OK({ ok: true, amount_mismatch: true });
      }
    }

    if (order.status === 'pending') {
      await supabase.from('orders')
        .update({ status: 'paid', paid_at: new Date().toISOString() })
        .eq('id', order.id)
        .eq('status', 'pending');
    }

    const { error: grantErr } = await supabase.rpc('grant_paid_order', { p_order_id: order.id });
    if (grantErr) {
      console.error('lava grant_paid_order failed', order.id, grantErr.message);
      return OK({ ok: true, granted: false, grant_error: grantErr.message });
    }

    return OK({ ok: true, granted: true });
  }

  if (refunded) {
    await supabase.from('orders').update({ status: 'refunded' }).eq('id', order.id);
    const { error: revokeErr } = await supabase.rpc('revoke_paid_order', { p_order_id: order.id });
    if (revokeErr) console.error('lava revoke_paid_order failed', order.id, revokeErr.message);

    return OK({ ok: true, revoked: true });
  }

  return OK({ ok: true, ignored: status });
});
