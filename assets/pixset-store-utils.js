/* Pixset Studio — чистые вспомогательные функции витрины, предзаказов, тем и вкладок игр.
 * Не зависит от браузера и Supabase SDK, поэтому покрывается модульными тестами. */

export const LICENSED_THEMES = {
  byteblaster: 'byte-blaster',
  hearthhold: 'hearthhold',
};

export const VALID_THEMES = ['industrial', 'arcade', 'minimal', 'byteblaster', 'hearthhold'];

/** Запасные метаданные игр студии на случай неполного ответа каталога или до миграции. */
export const STUDIO_GAME_FALLBACKS = [
  {
    slug: 'byte-blaster',
    title: 'Byte Blaster',
    tagline: 'Взломай сеть GRID',
    tagline_en: 'Hack the GRID network',
    icon_url: '/byte-blaster/assets/logo.png',
    cover_url: '/byte-blaster/assets/logo-512.png',
    page_url: '/byte-blaster/buy/',
    sort_order: 0,
  },
  {
    slug: 'hearthhold',
    title: 'Hearthhold',
    tagline: 'Атмосферный симулятор колонии в живом воксельном 3D-мире',
    tagline_en: 'An atmospheric colony survival simulator in a living 3D voxel world',
    icon_url: '/Hearthhold/assets/logo.png',
    cover_url: '/Hearthhold/assets/logo-cover.jpg',
    page_url: '/Hearthhold/buy/',
    sort_order: 1,
  },
];

/**
 * Сливает строки из базы с известными играми студии так, чтобы ни одна игра
 * студии не пропадала из выпадающих списков админки (выдача лицензий, сборки,
 * промокоды, вкладки) и сохраняла порядок sort_order.
 */
export function mergeStudioGames(dbGames, fallbacks = STUDIO_GAME_FALLBACKS) {
  const bySlug = new Map();
  const list = Array.isArray(dbGames) ? dbGames : [];
  for (const g of list) {
    if (g && g.slug) bySlug.set(g.slug, { ...g });
  }
  for (const fb of (Array.isArray(fallbacks) ? fallbacks : [])) {
    if (!fb || !fb.slug) continue;
    const prev = bySlug.get(fb.slug);
    if (!prev) {
      bySlug.set(fb.slug, { ...fb, is_published: false, _fallback: true });
    } else {
      bySlug.set(fb.slug, {
        ...fb,
        ...prev,
        icon_url: prev.icon_url || fb.icon_url,
        cover_url: prev.cover_url || fb.cover_url,
        page_url: prev.page_url || fb.page_url,
        tagline: prev.tagline || fb.tagline,
        tagline_en: prev.tagline_en || fb.tagline_en,
      });
    }
  }
  return [...bySlug.values()].sort(
    (a, b) => (Number(a.sort_order) || 0) - (Number(b.sort_order) || 0)
  );
}

/** Путь возврата после оплаты ЮKassa в зависимости от игры. */
export function getCheckoutReturnPath(gameSlug) {
  if (gameSlug === 'byte-blaster') return '/byte-blaster/thank-you/';
  if (gameSlug === 'hearthhold') return '/Hearthhold/thank-you/';
  return '/thank-you/';
}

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

/** Преобразует строковое/булево значение флага (app_settings / app_config) в boolean. */
export function parseBoolFlag(raw, defaultValue = true) {
  if (raw === undefined || raw === null) return defaultValue;
  if (typeof raw === 'boolean') return raw;
  const s = String(raw).trim().toLowerCase();
  if (s === '' || s === 'null' || s === 'undefined') return defaultValue;
  if (s === '0' || s === 'false' || s === 'closed' || s === 'off' || s === 'no') return false;
  if (s === '1' || s === 'true' || s === 'open' || s === 'on' || s === 'yes') return true;
  return defaultValue;
}

/**
 * Единая проверка доступности веб-версии Hearthhold:
 * учитывает одновременно app_settings.channel_web (переключатель каналов в админке),
 * опциональный channel_web_hearthhold и app_config.hh_web_open (рубильник веб-версии).
 */
export function isHearthholdWebOpen(settings = {}, appConfigRows = []) {
  const s = settings && typeof settings === 'object' ? settings : {};
  if (!parseBoolFlag(s.channel_web, true)) return false;
  if (Object.prototype.hasOwnProperty.call(s, 'channel_web_hearthhold')) {
    if (!parseBoolFlag(s.channel_web_hearthhold, true)) return false;
  }
  const rows = Array.isArray(appConfigRows)
    ? appConfigRows
    : (appConfigRows && typeof appConfigRows === 'object' ? [appConfigRows] : []);
  for (const row of rows) {
    if (!row) continue;
    if (row.key === undefined || row.key === 'hh_web_open') {
      if (!parseBoolFlag(row.value, true)) return false;
    }
  }
  return true;
}

/** Единое вычисленное состояние раздела Hearthhold для согласованного отображения всех страниц. */
export function resolveHearthholdPageState(game, settings = {}, appConfigRows = [], lang = 'ru') {
  const status = getGameSaleStatus(game);
  const webOpen = isHearthholdWebOpen(settings, appConfigRows);
  const isAnnouncement = status === 'announcement';
  const isPreorder = status === 'preorder';
  const isAvailable = status === 'available';
  const releaseWindow = game ? formatReleaseWindow(game, lang) : (lang === 'en' ? 'Coming soon' : 'Скоро');
  const preorderBonus = isPreorder && game
    ? (lang === 'en'
        ? (game.preorder_bonus_en || game.preorder_bonus_ru || '')
        : (game.preorder_bonus_ru || game.preorder_bonus_en || ''))
    : '';
  return {
    status,
    webOpen,
    isAnnouncement,
    isPreorder,
    isAvailable,
    releaseWindow,
    preorderBonus,
  };
}

