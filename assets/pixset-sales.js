/* Действующие распродажи — для витрины, страницы игры и страницы покупки.
 *
 * Цену считает база (active_sales), здесь её только забирают и рисуют: подменить
 * сумму из браузера нельзя, оплата всё равно идёт по цене, которую посчитает
 * create_order. Запрос публичный: гостю распродажу тоже надо видеть.
 *
 * Не ответили — распродажи просто нет, страница показывает обычную цену.
 */
import {
  STUDIO_GAME_FALLBACKS, formatSaleGameTitles, formatSaleEndDate,
  createTimeoutFetch, DEFAULT_SUPABASE_URL, resolveSupabaseEndpoints,
} from '/assets/pixset-store-utils.js';

const KEY = 'sb_publishable_1bj04J3qsO1EqsKPQeSbmg_cBDEtreK';
const apiFetch = createTimeoutFetch({ timeoutMs: 7500, defaultUrl: DEFAULT_SUPABASE_URL });
const API = resolveSupabaseEndpoints()[0] || DEFAULT_SUPABASE_URL;

let pending = null;
let titlesCache = new Map(STUDIO_GAME_FALLBACKS.map((g) => [g.slug, g.title]));

/** Карта «игра:валюта» → { sale_id, title, ends_at, price_full, price_sale, games }. Один запрос на страницу. */
export function loadSales() {
  if (!pending) {
    pending = Promise.all([
      apiFetch(API + '/rest/v1/rpc/active_sales', {
        method: 'POST',
        headers: { apikey: KEY, 'Content-Type': 'application/json' },
        body: '{}',
      }).then((r) => (r.ok ? r.json() : [])).catch(() => []),
      apiFetch(API + '/rest/v1/games?select=slug,title', {
        headers: { apikey: KEY },
      }).then((r) => (r.ok ? r.json() : [])).catch(() => []),
    ])
      .then(([rows, gameRows]) => {
        for (const g of gameRows || []) {
          if (g && g.slug && g.title) titlesCache.set(g.slug, g.title);
        }
        const bySaleCur = new Map();
        for (const s of rows || []) {
          const k = s.sale_id + ':' + s.currency;
          if (!bySaleCur.has(k)) bySaleCur.set(k, []);
          const list = bySaleCur.get(k);
          if (s.game_slug && !list.includes(s.game_slug)) list.push(s.game_slug);
        }
        const map = new Map();
        for (const s of rows || []) {
          const games = bySaleCur.get(s.sale_id + ':' + s.currency) || (s.game_slug ? [s.game_slug] : []);
          map.set(s.game_slug + ':' + s.currency, { ...s, games });
        }
        return map;
      })
      .catch(() => new Map());
  }
  return pending;
}

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/** Сумма из копеек/центов. Целое число рублей — без «,00» в хвосте. */
export function money(cents, cur) {
  const v = cents / 100;
  if (cur === 'RUB') {
    return (Number.isInteger(v) ? v.toLocaleString('ru-RU')
      : v.toLocaleString('ru-RU', { minimumFractionDigits: 2 })) + ' ₽';
  }
  return '$' + v.toFixed(2);
}

/** «−30%» — на сколько распродажная цена ниже обычной. */
export function saleOffText(sale) {
  const pct = Math.round((1 - sale.price_sale / sale.price_full) * 100);
  return '−' + Math.max(1, pct) + '%';
}

function fmt(iso, lang) {
  return formatSaleEndDate(iso, lang);
}

/** Список названий всех игр/продуктов, участвующих в распродаже. */
export function saleGameNames(sale, titlesMap = null) {
  const merged = new Map(titlesCache);
  if (titlesMap instanceof Map) {
    titlesMap.forEach((v, k) => { if (v) merged.set(k, v); });
  } else if (titlesMap && typeof titlesMap === 'object') {
    Object.entries(titlesMap).forEach(([k, v]) => { if (v) merged.set(k, v); });
  }
  return formatSaleGameTitles(sale, merged);
}

/** Плашка распродажи сразу на двух языках (показывает все игры, если в акции их несколько). */
const SALE_ICO = '<svg class="sale-ico" viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-2px;margin-right:5px"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>';
export function saleBadgeHtml(sale, titlesMap = null) {
  const off = esc(saleOffText(sale));
  const name = sale.title ? esc(String(sale.title).toUpperCase()) : '';
  const names = saleGameNames(sale, titlesMap);
  const gamesPart = names.length > 1 ? ` · ${esc(names.join(', '))}` : '';
  return `<span data-l="ru">${SALE_ICO}${name || 'РАСПРОДАЖА'} ${off}${gamesPart} · до ${esc(fmt(sale.ends_at, 'ru'))}</span>`
       + `<span data-l="en">${SALE_ICO}${name || 'SALE'} ${off}${gamesPart} · until ${esc(fmt(sale.ends_at, 'en'))}</span>`;
}

/** Цена с зачёркнутой старой — HTML для любого блока с ценой. */
export function salePriceHtml(sale, cur) {
  return `<s style="opacity:.55;font-size:.7em;margin-right:8px">${esc(money(sale.price_full, cur))}</s>`
       + esc(money(sale.price_sale, cur));
}
