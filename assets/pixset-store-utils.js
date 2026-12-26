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

function parseIsoDateUtc(raw) {
  if (!raw) return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(raw));
  if (!m) return null;
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  const dt = new Date(Date.UTC(year, month - 1, day));
  if (Number.isNaN(dt.getTime())) return null;
  return { dt, year, month, day, key: `${m[1]}-${m[2]}-${m[3]}` };
}

function formatUtcDate(dt, lang = 'ru', withYear = true) {
  const en = lang === 'en';
  const opts = withYear
    ? { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }
    : { day: 'numeric', month: 'long', timeZone: 'UTC' };
  const formatted = new Intl.DateTimeFormat(en ? 'en-US' : 'ru-RU', opts).format(dt);
  return en ? formatted : formatted.replace(/\s*г\.?$/, '');
}

/**
 * Форматирует ожидаемый срок выхода (используется и для «Анонса», и для «Предзаказа»):
 *   - soon          → «Скоро» / «Coming soon»
 *   - quarter       → «2 квартал 2026» / «Q2 2026»
 *   - quarter_range → «2–4 квартал 2026» / «Q2–Q4 2026» (или через год: «3 квартал 2026 – 1 квартал 2027»)
 *   - date          → «15 марта 2027» / «March 15, 2027»
 *   - date_range    → «15 марта – 30 апреля 2027» / «March 15 – April 30, 2027»
 */
export function formatReleaseWindow(game, lang = 'ru') {
  if (!game) return null;
  const en = lang === 'en';
  const mode = game.announcement_mode || 'soon';
  const clampQ = (v, fb = 1) => Math.min(4, Math.max(1, Number(v) || fb));
  const curYear = new Date().getFullYear();

  if (mode === 'quarter') {
    const q = clampQ(game.announcement_quarter, 1);
    const y = Number(game.announcement_year) || curYear;
    return en ? `Q${q} ${y}` : `${q} квартал ${y}`;
  }

  if (mode === 'quarter_range') {
    const q1 = clampQ(game.announcement_quarter, 1);
    const y1 = Number(game.announcement_year) || curYear;
    let q2 = clampQ(game.announcement_quarter_end ?? q1, q1);
    let y2 = Number(game.announcement_year_end ?? y1) || y1;
    if (y2 * 4 + q2 < y1 * 4 + q1) {
      y2 = y1;
      q2 = q1;
    }
    if (y1 === y2 && q1 === q2) {
      return en ? `Q${q1} ${y1}` : `${q1} квартал ${y1}`;
    }
    if (y1 === y2) {
      return en ? `Q${q1}–Q${q2} ${y1}` : `${q1}–${q2} квартал ${y1}`;
    }
    return en ? `Q${q1} ${y1} – Q${q2} ${y2}` : `${q1} квартал ${y1} – ${q2} квартал ${y2}`;
  }

  if (mode === 'date' && game.announcement_date) {
    const p = parseIsoDateUtc(game.announcement_date);
    if (p) return formatUtcDate(p.dt, lang, true);
  }

  if (mode === 'date_range' && game.announcement_date) {
    const p1 = parseIsoDateUtc(game.announcement_date);
    const p2 = parseIsoDateUtc(game.announcement_date_end);
    if (p1 && p2) {
      const [start, end] = p2.dt.getTime() < p1.dt.getTime() ? [p2, p1] : [p1, p2];
      if (start.key === end.key) return formatUtcDate(start.dt, lang, true);
      if (start.year === end.year) {
        return `${formatUtcDate(start.dt, lang, false)} – ${formatUtcDate(end.dt, lang, true)}`;
      }
      return `${formatUtcDate(start.dt, lang, true)} – ${formatUtcDate(end.dt, lang, true)}`;
    }
    if (p1) return formatUtcDate(p1.dt, lang, true);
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

function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));
}

function isSafeWikiHref(raw) {
  const s = String(raw || '').trim();
  if (!s || /[\s"'<>]/.test(s)) return false;
  return /^\/(?!\/)/.test(s) || /^https:\/\//i.test(s);
}

/**
 * Безопасный рендерер Markdown для статей Вики (защита от XSS):
 *   - весь сырой HTML предварительно экранируется;
 *   - ссылки [текст](url) разрешены только для относительных (/...) и https://;
 *   - поддерживаются заголовки (#/##/###), списки (- / 1.), цитаты (>),
 *     таблицы (| a | b |), код (```, `), **жирный**, *курсив* и ---.
 */
export function renderSafeWikiMarkdown(markdown) {
  const src = String(markdown ?? '').replace(/\r\n?/g, '\n');
  if (!src.trim()) return '';

  const renderInline = (rawText) => {
    const codeTokens = [];
    const withCodeTokens = String(rawText).replace(/`([^`\n]+)`/g, (_, code) => {
      const idx = codeTokens.length;
      codeTokens.push(`<code>${escapeHtml(code)}</code>`);
      return `\u0000CODE${idx}\u0000`;
    });

    const escaped = escapeHtml(withCodeTokens);
    const withLinks = escaped.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, rawHref) => {
      const unescapedHref = rawHref
        .replace(/&amp;/g, '&')
        .replace(/&#39;/g, "'")
        .replace(/&quot;/g, '"');
      if (!isSafeWikiHref(unescapedHref)) return label;
      const ext = /^https:\/\//i.test(unescapedHref)
        ? ' target="_blank" rel="noopener noreferrer"'
        : '';
      return `<a href="${escapeHtml(unescapedHref)}"${ext}>${label}</a>`;
    });

    const formatted = withLinks
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\*([^*\n]+)\*/g, '<em>$1</em>');

    return formatted.replace(/\u0000CODE(\d+)\u0000/g, (_, idx) => codeTokens[Number(idx)] || '');
  };

  const lines = src.split('\n');
  const out = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) { i++; continue; }

    if (/^```/.test(trimmed)) {
      const codeLines = [];
      i++;
      while (i < lines.length && !/^```/.test(lines[i].trim())) {
        codeLines.push(escapeHtml(lines[i]));
        i++;
      }
      if (i < lines.length) i++;
      out.push(`<pre><code>${codeLines.join('\n')}</code></pre>`);
      continue;
    }

    if (/^(-{3,}|\*{3,})$/.test(trimmed)) {
      out.push('<hr class="wiki-hr">');
      i++;
      continue;
    }

    const hMatch = /^(#{1,3})\s+(.+)$/.exec(trimmed);
    if (hMatch) {
      const tag = hMatch[1].length >= 3 ? 'h3' : 'h2';
      out.push(`<${tag}>${renderInline(hMatch[2])}</${tag}>`);
      i++;
      continue;
    }

    if (/^>\s?/.test(trimmed)) {
      const quoteLines = [];
      while (i < lines.length && /^>\s?/.test(lines[i].trim())) {
        quoteLines.push(renderInline(lines[i].trim().replace(/^>\s?/, '')));
        i++;
      }
      out.push(`<div class="note">${quoteLines.join('<br>')}</div>`);
      continue;
    }

    if (
      /^\|.+\|$/.test(trimmed) &&
      i + 1 < lines.length &&
      /^\|[\s:|-]+\|$/.test(lines[i + 1].trim())
    ) {
      const splitCells = (row) => row.trim().slice(1, -1).split('|').map((c) => renderInline(c.trim()));
      const headers = splitCells(trimmed);
      i += 2;
      const bodyRows = [];
      while (i < lines.length && /^\|.+\|$/.test(lines[i].trim())) {
        bodyRows.push(splitCells(lines[i].trim()));
        i++;
      }
      const headHtml = `<thead><tr>${headers.map((h) => `<th>${h}</th>`).join('')}</tr></thead>`;
      const bodyHtml = bodyRows.length
        ? `<tbody>${bodyRows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody>`
        : '';
      out.push(`<div class="tw"><table>${headHtml}${bodyHtml}</table></div>`);
      continue;
    }

    if (/^[-*]\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(`<li>${renderInline(lines[i].trim().replace(/^[-*]\s+/, ''))}</li>`);
        i++;
      }
      out.push(`<ul class="clean">${items.join('')}</ul>`);
      continue;
    }

    if (/^\d+\.\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(`<li>${renderInline(lines[i].trim().replace(/^\d+\.\s+/, ''))}</li>`);
        i++;
      }
      out.push(`<ol>${items.join('')}</ol>`);
      continue;
    }

    const pLines = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^(#{1,3}\s+|[-*]\s+|\d+\.\s+|>\s?|```|(-{3,}|\*{3,})$|\|.+\|$)/.test(lines[i].trim())
    ) {
      pLines.push(renderInline(lines[i].trim()));
      i++;
    }
    if (pLines.length) out.push(`<p>${pLines.join(' ')}</p>`);
  }

  return out.join('\n');
}

/** Возвращает список названий всех игр/продуктов, участвующих в распродаже. */
export function formatSaleGameTitles(saleOrSlugs, titlesMap = null) {
  const raw = Array.isArray(saleOrSlugs)
    ? saleOrSlugs
    : (saleOrSlugs && Array.isArray(saleOrSlugs.games) && saleOrSlugs.games.length
        ? saleOrSlugs.games
        : (saleOrSlugs && saleOrSlugs.game_slug ? [saleOrSlugs.game_slug] : []));
  const fallbackMap = new Map(STUDIO_GAME_FALLBACKS.map((g) => [g.slug, g.title]));
  const out = [];
  const seen = new Set();
  for (const slug of raw) {
    if (!slug || seen.has(slug)) continue;
    seen.add(slug);
    let title = null;
    if (titlesMap instanceof Map) title = titlesMap.get(slug);
    else if (titlesMap && typeof titlesMap === 'object') title = titlesMap[slug];
    out.push(title || fallbackMap.get(slug) || slug);
  }
  return out;
}

/**
 * Человекочитаемое описание списка наград промокода (поддерживает как
 * promo.rewards из превью/админки, так и applied[] из ответа promo_redeem).
 */
export function formatPromoRewardsList(rewards, titlesMap = null, currency = 'RUB', lang = 'ru') {
  const list = Array.isArray(rewards) ? rewards : [];
  const en = lang === 'en';
  const fallbackMap = new Map(STUDIO_GAME_FALLBACKS.map((g) => [g.slug, g.title]));
  const gameTitle = (slug) => {
    if (!slug) return en ? 'selected game' : 'выбранная игра';
    if (titlesMap instanceof Map && titlesMap.has(slug)) return titlesMap.get(slug);
    if (titlesMap && typeof titlesMap === 'object' && titlesMap[slug]) return titlesMap[slug];
    return fallbackMap.get(slug) || slug;
  };
  const fmtMoney = (cents, cur) => {
    const v = Number(cents || 0) / 100;
    if (cur === 'USD') return '$' + v.toFixed(2);
    return (Number.isInteger(v) ? v.toLocaleString('ru-RU') : v.toFixed(2)) + ' ₽';
  };

  return list.map((r) => {
    if (!r || typeof r !== 'object') return null;
    if (r.type === 'license') {
      const title = r.game_slug ? gameTitle(r.game_slug) : (en ? 'any game of choice' : 'игра на выбор');
      if (r.days) {
        return en ? `${title} (${r.days} d.)` : `${title} (${r.days} дн.)`;
      }
      return en ? `${title} (forever)` : `${title} (навсегда)`;
    }
    if (r.type === 'discount') {
      const target = r.game_slug ? ` (${gameTitle(r.game_slug)})` : '';
      if (r.percent_off) return (en ? `−${r.percent_off}% discount` : `скидка ${r.percent_off}%`) + target;
      const amt = fmtMoney(r.amount_off, currency);
      return (en ? `−${amt} discount` : `скидка ${amt}`) + target;
    }
    if (r.type === 'wallet') {
      const cents = currency === 'USD' ? (r.amount_usd ?? r.amount_rub) : (r.amount_rub ?? r.amount_usd);
      const cur = currency === 'USD' && r.amount_usd != null ? 'USD' : (r.amount_rub != null ? 'RUB' : 'USD');
      const amt = fmtMoney(r.amount != null ? r.amount : cents, r.currency || cur);
      return en ? `+${amt} to balance` : `+${amt} на баланс`;
    }
    if (r.type === 'points') {
      const amt = fmtMoney(r.points ?? r.amount, r.currency || currency);
      return en ? `+${amt} bonus points` : `+${amt} баллов`;
    }
    if (r.type === 'badge') {
      return en ? `badge «${r.badge_slug}»` : `бейдж «${r.badge_slug}»`;
    }
    return null;
  }).filter(Boolean);
}

/**
 * Форматирует дату окончания распродажи с обязательным указанием года:
 *   - RU: «5 марта 2027 года» (для формулировки «до 5 марта 2027 года»)
 *   - EN: «March 5, 2027» (для формулировки «until March 5, 2027»)
 */
export function formatSaleEndDate(iso, lang = 'ru') {
  if (!iso) return '';
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return '';
  const en = lang === 'en';
  if (en) {
    return new Intl.DateTimeFormat('en-US', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(dt);
  }
  const formatted = new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(dt);
  return formatted.replace(/\s*г\.?$/, '') + ' года';
}

/**
 * Проверяет, что параметр ?next= указывает строго на относительный путь
 * внутри текущего сайта (защита от open redirect, включая /\\evil.com).
 */
export function isSafeNextPath(raw) {
  const s = String(raw ?? '');
  if (!s || !/^\/(?![/\\])[^\x00-\x1f]*$/.test(s)) return false;
  try {
    const u = new URL(s, 'https://pixset.local');
    return u.origin === 'https://pixset.local';
  } catch {
    return false;
  }
}

/**
 * Рассчитывает комиссию ЮKassa, чистую сумму к зачислению и налог НПД 4%
 * («Мой налог»). По ст. 8 422-ФЗ налог НПД рассчитывается с полной суммы
 * оплаты покупателем (grossKop), а не после вычета комиссии платёжной системы.
 */
export function calculateYooKassaNetAndTax(grossKop, netIncomeKop = null, opts = {}) {
  const gross = Math.max(0, Math.round(Number(grossKop) || 0));
  const taxRate = Number.isFinite(opts.taxRate) ? opts.taxRate : 0.04;
  const estFeeRate = Number.isFinite(opts.estimatedFeeRate) ? opts.estimatedFeeRate : 0.035;
  const hasActualNet = netIncomeKop !== null && netIncomeKop !== undefined && Number.isFinite(Number(netIncomeKop));
  const net = hasActualNet
    ? Math.max(0, Math.round(Number(netIncomeKop)))
    : Math.max(0, gross - Math.round(gross * estFeeRate));
  const fee = Math.max(0, gross - net);
  const tax = Math.round(gross * taxRate);
  const netAfterTax = Math.max(0, net - tax);
  return {
    grossKop: gross,
    netKop: net,
    feeKop: fee,
    isFeeEstimated: !hasActualNet,
    taxKop: tax,
    netAfterTaxKop: netAfterTax,
  };
}

/** Локализация 12 биомов мира Hearthhold (worldType из сохранений). */
export const HEARTHHOLD_WORLD_TYPES = {
  island:      { ru: 'Остров', en: 'Island' },
  mainland:    { ru: 'Материк', en: 'Mainland' },
  valley:      { ru: 'Речная долина', en: 'River Valley' },
  lakeland:    { ru: 'Озёрный край', en: 'Lakeland' },
  peninsula:   { ru: 'Полуостров', en: 'Peninsula' },
  delta:       { ru: 'Речная дельта', en: 'River Delta' },
  plateau:     { ru: 'Высокогорное плато', en: 'Highland Plateau' },
  archipelago: { ru: 'Архипелаг', en: 'Archipelago' },
  fjords:      { ru: 'Фьорды', en: 'Fjords' },
  highlands:   { ru: 'Северное нагорье', en: 'Northern Highlands' },
  canyons:     { ru: 'Каньоны', en: 'Canyons' },
  atoll:       { ru: 'Атолл', en: 'Atoll' },
};

/** Название биома Hearthhold на языке интерфейса. */
export function formatHearthholdWorldType(worldType, lang = 'ru') {
  const key = String(worldType || '').trim();
  if (!key) return '';
  const entry = HEARTHHOLD_WORLD_TYPES[key] || HEARTHHOLD_WORLD_TYPES[key.toLowerCase()];
  if (entry) return lang === 'en' ? entry.en : entry.ru;
  return key;
}

/** Нормализует счётчик достижений и карту времени открытия из game_stats.data. */
export function normalizeHearthholdAchStats(data) {
  const d = data && typeof data === 'object' ? data : {};
  const rawMax = Number(d.achMax);
  const total = Number.isFinite(rawMax) && rawMax > 0 ? Math.floor(rawMax) : 100;
  const achTimes = (d.achTimes && typeof d.achTimes === 'object' && !Array.isArray(d.achTimes))
    ? d.achTimes
    : {};
  const timesCount = Object.keys(achTimes).length;
  const rawAch = d.ach != null && Number.isFinite(Number(d.ach)) ? Math.floor(Number(d.ach)) : null;
  const unlocked = Math.max(0, Math.min(total, rawAch != null ? Math.max(rawAch, timesCount) : timesCount));
  return { unlocked, total, achTimes };
}

/**
 * Вычисляет процент общего прогресса игры (0..100) для карточки в профиле:
 *   - если игра явно прислала `completion` (0..1), использует его;
 *   - для Hearthhold / игр с `ach` и `achTimes` считает процент открытых достижений.
 */
export function computeGameCompletionPct(gameSlug, data) {
  if (!data || typeof data !== 'object') return null;
  if (data.completion != null && Number.isFinite(Number(data.completion))) {
    return Math.max(0, Math.min(100, Math.round(Number(data.completion) * 100)));
  }
  const hasAchData = data.ach != null || (data.achTimes && typeof data.achTimes === 'object');
  if (gameSlug === 'hearthhold') {
    if (!Object.keys(data).length) return null;
    const { unlocked, total } = normalizeHearthholdAchStats(data);
    return total > 0 ? Math.max(0, Math.min(100, Math.round((unlocked / total) * 100))) : 0;
  }
  if (hasAchData) {
    const { unlocked, total } = normalizeHearthholdAchStats(data);
    return total > 0 ? Math.max(0, Math.min(100, Math.round((unlocked / total) * 100))) : 0;
  }
  return null;
}

export const DEFAULT_SUPABASE_URL = 'https://zyjhvuhovimorpokiwty.supabase.co';
/** Дополнительные официальные зеркала / reverse-proxy (приоритетнее прямого хоста, если заданы). */
export const SUPABASE_FALLBACK_URLS = [];

function normalizeSafeOriginUrl(raw) {
  const s = String(raw ?? '').trim().replace(/\/+$/, '');
  if (!s) return null;
  try {
    const u = new URL(s);
    const isHttps = u.protocol === 'https:';
    const isLocalHttp = u.protocol === 'http:' && (u.hostname === 'localhost' || u.hostname === '127.0.0.1');
    if ((!isHttps && !isLocalHttp) || u.username || u.password) return null;
    if (u.pathname && u.pathname !== '/') {
      return (u.origin + u.pathname).replace(/\/+$/, '');
    }
    return u.origin;
  } catch {
    return null;
  }
}

/**
 * Возвращает упорядоченный список URL Supabase:
 * 1) opts.primary / window.PIXSET_SUPABASE_URL / localStorage.pixsetSupabaseProxy
 * 2) официальные зеркала SUPABASE_FALLBACK_URLS
 * 3) базовый адрес DEFAULT_SUPABASE_URL
 */
export function resolveSupabaseEndpoints(opts = {}) {
  const list = [];
  const push = (val) => {
    const norm = normalizeSafeOriginUrl(val);
    if (norm && !list.includes(norm)) list.push(norm);
  };
  push(opts.primary);
  try {
    if (typeof window !== 'undefined' && window.PIXSET_SUPABASE_URL) {
      push(window.PIXSET_SUPABASE_URL);
    }
  } catch {}
  try {
    if (typeof localStorage !== 'undefined') {
      push(localStorage.getItem('pixsetSupabaseProxy'));
    }
  } catch {}
  const fallbacks = Array.isArray(opts.fallbacks) ? opts.fallbacks : SUPABASE_FALLBACK_URLS;
  for (const fb of fallbacks) push(fb);
  push(opts.defaultUrl || DEFAULT_SUPABASE_URL);
  return list;
}

/** Проверяет, вызвана ли ошибка обрывом сети или таймаутом (блокировка провайдера / офлайн). */
export function isNetworkTimeoutError(err) {
  if (!err) return false;
  if (err.code === 'network_timeout' || err.name === 'AbortError' || err.name === 'TimeoutError') {
    return true;
  }
  const msg = String(err.message || err || '').toLowerCase();
  return /network_timeout|aborterror|timed?\s*out|failed to fetch|networkerror|load failed|fetch failed|err_connection|econnreset|enotfound/.test(msg);
}

/** Ограничивает ожидание любого промиса заданным таймаутом, чтобы загрузчик страницы не висел вечно. */
export function withTimeout(promise, ms = 9500, label = 'network_timeout') {
  return new Promise((resolve, reject) => {
    let settled = false;
    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      const err = new Error(label);
      err.code = 'network_timeout';
      reject(err);
    }, Math.max(100, Number(ms) || 9500));

    Promise.resolve(promise).then(
      (val) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve(val);
      },
      (err) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        reject(err);
      },
    );
  });
}

function getRequestUrl(input) {
  if (typeof input === 'string') return input;
  if (input && typeof input.url === 'string') return input.url;
  return String(input || '');
}

/**
 * Создаёт обёртку над fetch с жёстким AbortController-таймаутом и
 * автоматическим переключением на резервные прокси-зеркала Supabase.
 */
export function createTimeoutFetch(opts = {}) {
  const timeoutMs = Math.max(200, Number(opts.timeoutMs) || 9000);
  const defaultOrigin = normalizeSafeOriginUrl(opts.defaultUrl || DEFAULT_SUPABASE_URL) || DEFAULT_SUPABASE_URL;
  let preferredOrigin = null;

  return async function pixsetTimeoutFetch(input, init = {}) {
    const fetchFn = opts.fetchImpl || globalThis.fetch;
    if (typeof fetchFn !== 'function') {
      throw new Error('fetch_unavailable');
    }

    const rawUrl = getRequestUrl(input);
    const configured = (Array.isArray(opts.endpoints) && opts.endpoints.length)
      ? opts.endpoints.map(normalizeSafeOriginUrl).filter(Boolean)
      : resolveSupabaseEndpoints(opts);
    const endpoints = configured.length ? configured : [defaultOrigin];

    const matchedOrigin = endpoints.find((ep) => rawUrl.startsWith(ep))
      || (rawUrl.startsWith(defaultOrigin) ? defaultOrigin : null);

    // Если запрос адресован не в Supabase — просто защищаем его таймаутом без переписывания URL.
    const candidates = matchedOrigin
      ? (preferredOrigin && endpoints.includes(preferredOrigin)
          ? [preferredOrigin, ...endpoints.filter((e) => e !== preferredOrigin)]
          : endpoints)
      : [null];

    let lastErr = null;
    for (let i = 0; i < candidates.length; i++) {
      const targetOrigin = candidates[i];
      const finalUrl = targetOrigin
        ? targetOrigin + rawUrl.slice(matchedOrigin.length)
        : rawUrl;
      const targetInput = (typeof input === 'string' || !targetOrigin)
        ? (targetOrigin ? finalUrl : input)
        : new Request(finalUrl, (input && typeof input.clone === 'function' && i + 1 < candidates.length) ? input.clone() : input);

      const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
      let timedOut = false;
      const extSignal = init && init.signal;
      const onExtAbort = () => { if (ctrl) ctrl.abort(); };
      if (extSignal) {
        if (extSignal.aborted) {
          if (ctrl) ctrl.abort();
        } else if (typeof extSignal.addEventListener === 'function') {
          extSignal.addEventListener('abort', onExtAbort, { once: true });
        }
      }
      const timer = ctrl
        ? setTimeout(() => { timedOut = true; try { ctrl.abort(); } catch {} }, timeoutMs)
        : null;

      try {
        const nextInit = ctrl ? { ...init, signal: ctrl.signal } : init;
        const res = await fetchFn(targetInput, nextInit);
        // Если зеркало вернуло шлюзовую ошибку 502/503/504, пробуем следующий адрес.
        if (targetOrigin && i + 1 < candidates.length && (res.status === 502 || res.status === 503 || res.status === 504)) {
          lastErr = new Error('proxy_' + res.status);
          continue;
        }
        if (targetOrigin) preferredOrigin = targetOrigin;
        return res;
      } catch (err) {
        if (timedOut) {
          const toErr = new Error('network_timeout');
          toErr.code = 'network_timeout';
          lastErr = toErr;
        } else {
          lastErr = err;
        }
        if (extSignal && extSignal.aborted) throw lastErr;
      } finally {
        if (timer) clearTimeout(timer);
        if (extSignal && typeof extSignal.removeEventListener === 'function') {
          extSignal.removeEventListener('abort', onExtAbort);
        }
      }
    }

    throw lastErr || new Error('network_timeout');
  };
}
