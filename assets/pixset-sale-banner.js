/* Полоса активной распродажи — подключается на любую страницу:
 *   <script type="module" src="/assets/pixset-sale-banner.js"></script>
 * Показывает название распродажи, процент скидки и ВСЕ игры/продукты, которые
 * участвуют в этой распродаже.
 */
import { loadSales, saleGameNames } from '/assets/pixset-sales.js';
import {
  formatSaleEndDate, createTimeoutFetch, DEFAULT_SUPABASE_URL, resolveSupabaseEndpoints,
} from '/assets/pixset-store-utils.js';

const KEY = 'sb_publishable_1bj04J3qsO1EqsKPQeSbmg_cBDEtreK';
const apiFetch = createTimeoutFetch({ timeoutMs: 7500, defaultUrl: DEFAULT_SUPABASE_URL });
const API = resolveSupabaseEndpoints()[0] || DEFAULT_SUPABASE_URL;

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

async function gameTitles() {
  try {
    const r = await apiFetch(API + '/rest/v1/games?select=slug,title', { headers: { apikey: KEY } });
    const rows = r.ok ? await r.json() : [];
    return new Map(rows.map((g) => [g.slug, g.title]));
  } catch { return new Map(); }
}

function lang() {
  const l = document.documentElement.getAttribute('data-site-lang');
  return l === 'en' ? 'en' : 'ru';
}

function currency() {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    const ru = /^(Europe\/(Moscow|Kaliningrad|Samara|Volgograd|Kirov|Saratov|Astrakhan|Ulyanovsk)|Asia\/(Yekaterinburg|Omsk|Novosibirsk|Krasnoyarsk|Irkutsk|Yakutsk|Vladivostok|Magadan|Kamchatka|Barnaul|Tomsk|Novokuznetsk|Chita|Khandyga|Sakhalin|Srednekolymsk|Ust-Nera|Anadyr))$/;
    return ru.test(tz) ? 'RUB' : 'USD';
  } catch { return 'USD'; }
}

function fmt(iso, l) {
  return formatSaleEndDate(iso, l);
}

function buyUrl(slug) {
  if (slug === 'byte-blaster') return '/byte-blaster/buy/';
  if (slug === 'hearthhold') return '/Hearthhold/buy/';
  return `/store/buy/?game=${encodeURIComponent(slug)}`;
}

const DISMISS_KEY = (id) => `pixsetSaleDismissed:${id}`;

async function boot() {
  if (document.getElementById('pixSaleBar')) return;
  let map;
  try { map = await loadSales(); } catch { return; }
  if (!map || !map.size) return;

  const cur = currency();
  const titles = await gameTitles();
  const seen = new Map();
  for (const s of map.values()) {
    if (s.currency !== cur) continue;
    if (!seen.has(s.sale_id)) seen.set(s.sale_id, s);
  }
  const sales = [...seen.values()].sort((a, b) => new Date(a.ends_at) - new Date(b.ends_at));
  if (!sales.length) return;

  const sale = sales[0];
  if (localStorage.getItem(DISMISS_KEY(sale.sale_id)) === '1') return;

  const l = lang();
  const pct = Math.round((1 - sale.price_sale / sale.price_full) * 100);
  const slugs = Array.isArray(sale.games) && sale.games.length ? sale.games : [sale.game_slug];
  const allTitles = saleGameNames(sale, titles).map(esc).join(', ');
  const more = sales.length > 1
    ? (l === 'ru' ? ` · ещё ${sales.length - 1} ${plural(sales.length - 1)}` : ` · +${sales.length - 1} more`)
    : '';

  const multi = slugs.length > 1;
  const ctaHref = multi ? '/store' : buyUrl(slugs[0]);
  const cleanPath = location.pathname.replace(/\/+$/, '') || '/';
  const onTargetPage = multi
    ? cleanPath === '/store'
    : (cleanPath === ctaHref.replace(/\/+$/, '') || (location.pathname + location.search) === ctaHref);

  const bar = document.createElement('div');
  bar.id = 'pixSaleBar';
  bar.innerHTML = `
    <style>
      #pixSaleBar{display:flex;align-items:center;gap:14px;flex-wrap:wrap;justify-content:center;
        padding:10px 44px 10px 16px;background:linear-gradient(90deg,#1a1200,#120a1a);
        border-bottom:1px solid var(--y,#ffd700);position:relative;font-family:inherit}
      #pixSaleBar .pb-text{display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:14px;color:var(--text,#eee);line-height:1.5}
      #pixSaleBar .pb-text b{color:var(--y,#ffd700)}
      #pixSaleBar .pb-ico{color:var(--y,#ffd700);flex:none}
      #pixSaleBar .pb-go{flex:0 0 auto;padding:6px 16px;border-radius:6px;font-size:13px;font-weight:600;
        text-decoration:none;color:#1a1200;background:var(--y,#ffd700);white-space:nowrap}
      #pixSaleBar .pb-go:hover{filter:brightness(1.1)}
      #pixSaleBar .pb-x{position:absolute;right:10px;top:50%;transform:translateY(-50%);
        background:none;border:0;color:var(--text-dim,#999);font-size:20px;line-height:1;cursor:pointer;padding:4px 8px}
      #pixSaleBar .pb-x:hover{color:var(--text,#eee)}
      @media (max-width:560px){ #pixSaleBar{padding:10px 40px 10px 12px;font-size:13px} }
    </style>
    <span class="pb-text"><svg class="pb-ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg><b>${esc(sale.title)}</b> — ${l === 'ru' ? 'скидка' : ''} <b>−${pct}%</b>
      ${l === 'ru' ? 'на' : 'off'} ${allTitles} · ${l === 'ru' ? 'до' : 'until'} ${esc(fmt(sale.ends_at, l))}${more}</span>
    ${onTargetPage ? '' : `<a class="pb-go" href="${esc(ctaHref)}">${esc(multi ? (l === 'ru' ? 'В МАГАЗИН →' : 'VIEW STORE →') : (l === 'ru' ? 'К ПОКУПКЕ →' : 'SHOP NOW →'))}</a>`}
    <button class="pb-x" type="button" aria-label="${l === 'ru' ? 'Закрыть' : 'Dismiss'}">×</button>`;

  const insert = () => {
    if (document.getElementById('pixSaleBar')) return;
    document.body.insertBefore(bar, document.body.firstChild);
  };
  if (document.body) insert();
  else document.addEventListener('DOMContentLoaded', insert, { once: true });

  bar.querySelector('.pb-x').onclick = () => {
    localStorage.setItem(DISMISS_KEY(sale.sale_id), '1');
    bar.remove();
  };
}

function plural(n) {
  const t = n % 100, o = n % 10;
  if (t > 10 && t < 20) return 'распродаж';
  if (o === 1) return 'распродажа';
  if (o >= 2 && o <= 4) return 'распродажи';
  return 'распродаж';
}

boot();
