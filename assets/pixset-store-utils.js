/* Pixset Studio — чистые вспомогательные функции витрины, предзаказов, тем и вкладок игр.
 * Не зависит от браузера и Supabase SDK, поэтому покрывается модульными тестами. */

export const LICENSED_THEMES = {
  byteblaster: 'byte-blaster',
  hearthhold: 'hearthhold',
};

export const VALID_THEMES = ['industrial', 'arcade', 'minimal', 'byteblaster', 'hearthhold'];

/**
 * Статус продаж игры на витрине:
 *   - 'announcement' — анонс без цены;
 *   - 'preorder'     — предзаказ с ценой, датой выхода и опциональным бонусом;
 *   - 'available'    — обычная продажа.
 */
export function getGameSaleStatus(game) {
  if (!game) return 'available';
  if (game.is_announcement) return 'announcement';
  if (game.is_preorder) return 'preorder';
  return 'available';
}

export function formatPrice(game, currency) {
  if (!game || game.is_announcement) return null;
  if (currency === 'RUB') {
    return game.price_rub == null ? null : (game.price_rub / 100).toLocaleString('ru-RU') + ' ₽';
  }
  return game.price_usd == null ? null : '$' + (game.price_usd / 100).toFixed(2);
}

/**
 * Форматирует ожидаемый срок выхода (используется и для «Анонса», и для «Предзаказа»):
 *   - soon    → «Скоро» / «Coming soon»
 *   - quarter → «2 квартал 2026» / «Q2 2026»
 *   - date    → «15 марта 2027» / «March 15, 2027»
 */
export function formatReleaseWindow(game, lang = 'ru') {
  if (!game) return null;
  const en = lang === 'en';
  const mode = game.announcement_mode || 'soon';
  if (mode === 'quarter') {
    const q = Math.min(4, Math.max(1, Number(game.announcement_quarter) || 1));
    const y = Number(game.announcement_year) || new Date().getFullYear();
    return en ? `Q${q} ${y}` : `${q} квартал ${y}`;
  }
  if (mode === 'date' && game.announcement_date) {
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(game.announcement_date));
    if (m) {
      const dt = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
      if (!Number.isNaN(dt.getTime())) {
        const formatted = new Intl.DateTimeFormat(en ? 'en-US' : 'ru-RU', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
          timeZone: 'UTC',
        }).format(dt);
        return en ? formatted : formatted.replace(/\s*г\.?$/, '');
      }
    }
  }
  return en ? 'Coming soon' : 'Скоро';
}

/** Текст метки для игры в режиме «Анонс» (цена при этом скрыта). */
export function formatAnnouncement(game, lang = 'ru') {
  if (!game || !game.is_announcement) return null;
  return formatReleaseWindow(game, lang);
}

/**
 * Адрес оформления покупки или предзаказа:
 *   - если у игры есть своя выделенная страница покупки (например /byte-blaster/buy/),
 *     ведём туда;
 *   - для остальных игр в продаже или предзаказе ведём на общую страницу /store/buy/?game=<slug>;
 *   - для анонса — на страницу игры.
 */
export function getGameCheckoutHref(game, customPages = {}) {
  if (!game || !game.slug) return '/store';
  const custom = customPages[game.slug] || '';
  if (game.is_announcement) {
    return game.page_url || custom || `/${encodeURIComponent(game.slug)}/`;
  }
  if (game.page_url && /\/buy\/?(\?|$)/i.test(game.page_url)) {
    return game.page_url;
  }
  if (custom && /\/buy\/?(\?|$)/i.test(custom)) {
    return custom;
  }
  return `/store/buy/?game=${encodeURIComponent(game.slug)}`;
}

export function isThemeUnlocked(themeId, ownedSlugs = [], legacyOwnsBB = false) {
  if (!VALID_THEMES.includes(themeId)) return false;
  const needed = LICENSED_THEMES[themeId];
  if (!needed) return true;
  const set = new Set(Array.isArray(ownedSlugs) ? ownedSlugs : []);
  if (legacyOwnsBB) set.add('byte-blaster');
  return set.has(needed);
}

export function resolveInitialTheme(savedTheme, ownedSlugs = [], legacyOwnsBB = false) {
  if (!savedTheme || !VALID_THEMES.includes(savedTheme)) return 'industrial';
  return isThemeUnlocked(savedTheme, ownedSlugs, legacyOwnsBB) ? savedTheme : 'industrial';
}

export function safeTabHref(href) {
  const s = String(href || '').trim();
  if (/^\/[^/]/.test(s) || s === '/' || /^https:\/\//i.test(s)) return s;
  return null;
}

export function normalizeGameTabs(tabs) {
  if (!Array.isArray(tabs)) return [];
  return tabs
    .filter((t) => t && t.visible !== false && t.label && safeTabHref(t.href))
    .map((t) => ({ ...t, href: safeTabHref(t.href) }))
    .sort((a, b) => (Number(a.sort_order) || 0) - (Number(b.sort_order) || 0));
}
