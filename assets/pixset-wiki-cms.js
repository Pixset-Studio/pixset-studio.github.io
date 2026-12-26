/* Общие иконки и динамический загрузчик статей Вики Pixset Studio + всех игр.
 * Хранит встроенный каталог разделов (для быстрого выбора в админке), рендерит
 * новые статьи и правки из public.wiki_articles без переписывания статического HTML. */
import { renderSafeWikiMarkdown, createTimeoutFetch, DEFAULT_SUPABASE_URL, resolveSupabaseEndpoints } from '/assets/pixset-store-utils.js';

const KEY = 'sb_publishable_1bj04J3qsO1EqsKPQeSbmg_cBDEtreK';
const apiFetch = createTimeoutFetch({ timeoutMs: 8000, defaultUrl: DEFAULT_SUPABASE_URL });
const API = resolveSupabaseEndpoints()[0] || DEFAULT_SUPABASE_URL;

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
));

export const WIKI_ICON_PATHS = {
  book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
  sword: '<polyline points="14.5 17.5 3 6 3 3 6 3 17.5 14.5"/><line x1="13" y1="19" x2="19" y2="13"/><line x1="16" y1="16" x2="20" y2="20"/><line x1="19" y1="21" x2="21" y2="19"/>',
  flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
  gamepad: '<line x1="6" y1="12" x2="10" y2="12"/><line x1="8" y1="10" x2="8" y2="14"/><line x1="15" y1="13" x2="15.01" y2="13"/><line x1="18" y1="11" x2="18.01" y2="11"/><rect x="2" y="6" width="20" height="12" rx="4"/>',
  castle: '<path d="M4 21V9l3-2V4h2v2h2V4h2v2h2V4h2v3l3 2v12z"/><path d="M10 21v-5a2 2 0 0 1 4 0v5"/>',
  skull: '<circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><path d="M8 20v2h8v-2"/><path d="m12.5 17-.5-1-.5 1h1z"/><path d="M16 20a2 2 0 0 0 1.56-3.25 8 8 0 1 0-11.12 0A2 2 0 0 0 8 20"/>',
  trophy: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
  handshake: '<path d="m11 17 2 2a1 1 0 1 0 3-3"/><path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4"/><path d="m21 3 1 11h-2"/><path d="M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3"/><path d="M3 4h8"/>',
  compass: '<circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>',
  wrench: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
  star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
  scroll: '<path d="M8 21h12a2 2 0 0 0 2-2v-2H10v2a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v3h4"/><path d="M19 17V5a2 2 0 0 0-2-2H4"/>',
  layers: '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',
};

export const WIKI_ICON_LABELS = {
  book: 'Книга / Статья',
  sword: 'Бой / Экшен',
  flame: 'Бета / Событие',
  gamepad: 'Геймплей / Игра',
  castle: 'Мир / Постройка',
  skull: 'Опасность / Враги',
  trophy: 'Турнир / Достижения',
  handshake: 'Коллаборация / Сообщество',
  compass: 'Исследование / Карта',
  wrench: 'Механики / Инструменты',
  shield: 'Защита / Герой',
  star: 'Важное / Новое',
  scroll: 'Лор / Хроника',
  layers: 'Система / Уровни',
};

export function wikiIconSvg(name = 'book', size = 22) {
  const paths = WIKI_ICON_PATHS[name] || WIKI_ICON_PATHS.book;
  return `<svg class="wiki-svg-ico" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
}

export const BUILTIN_WIKI_PRESETS = {
  studio: [
    { slug: 'madness-fight-alpha', title_ru: 'Madness Fight [Alpha]', title_en: 'Madness Fight [Alpha]', category_ru: 'Энциклопедия', category_en: 'Encyclopedia', icon: 'sword', summary_ru: 'Первая альфа-версия флагманской игры студии.', summary_en: 'The first alpha of the studio’s flagship game.' },
    { slug: 'madness-fight-beta', title_ru: 'Madness Fight [Beta]', title_en: 'Madness Fight [Beta]', category_ru: 'Энциклопедия', category_en: 'Encyclopedia', icon: 'flame', summary_ru: 'Бета-тестирование с новым контентом и механиками.', summary_en: 'The beta test, with new content and new mechanics.' },
    { slug: 'first-games', title_ru: 'Первые игры Pixset', title_en: 'The first Pixset games', category_ru: 'История', category_en: 'History', icon: 'gamepad', summary_ru: 'С чего всё начиналось — ранние проекты студии.', summary_en: 'Where it all began — the studio’s earliest projects.' },
    { slug: 'the-castle', title_ru: 'The Castle', title_en: 'The Castle', category_ru: 'Проекты', category_en: 'Projects', icon: 'castle', summary_ru: 'Атмосферный приключенческий проект с богатым лором.', summary_en: 'An atmospheric adventure with a lore of its own.' },
    { slug: 'pirate-event', title_ru: 'Pirate Event', title_en: 'Pirate Event', category_ru: 'События', category_en: 'Events', icon: 'skull', summary_ru: 'Ограниченное пиратское событие в Madness Fight.', summary_en: 'The limited-time pirate event in Madness Fight.' },
    { slug: 'cybersport', title_ru: 'Кибер спорт', title_en: 'Esports', category_ru: 'Сообщество', category_en: 'Community', icon: 'trophy', summary_ru: 'Соревновательный режим и турниры по Madness Fight.', summary_en: 'The competitive mode and Madness Fight tournaments.' },
    { slug: 'collaboration', title_ru: 'Pixset Studio × ORS', title_en: 'Pixset Studio × ORS', category_ru: 'Коллаборация', category_en: 'Collaboration', icon: 'handshake', summary_ru: 'Коллаборация студии с ORS — совместный проект.', summary_en: 'The studio’s collaboration with ORS.' },
  ],
  'byte-blaster': [
    { slug: 'overview', section_anchor: 'overview', title_ru: 'Обзор', title_en: 'Overview', icon: 'gamepad' },
    { slug: 'start', section_anchor: 'start', title_ru: 'С чего начать', title_en: 'Getting Started', icon: 'compass' },
    { slug: 'controls', section_anchor: 'controls', title_ru: 'Управление', title_en: 'Controls', icon: 'wrench' },
    { slug: 'modes', section_anchor: 'modes', title_ru: 'Режимы игры', title_en: 'Game Modes', icon: 'layers' },
    { slug: 'mechanics', section_anchor: 'mechanics', title_ru: 'Базовые механики', title_en: 'Core Mechanics', icon: 'shield' },
    { slug: 'robot', section_anchor: 'robot', title_ru: 'Стадии робота', title_en: 'Robot Stages', icon: 'star' },
    { slug: 'powerups', section_anchor: 'powerups', title_ru: 'Бонусы', title_en: 'Power-ups', icon: 'flame' },
    { slug: 'enemies', section_anchor: 'enemies', title_ru: 'Враги', title_en: 'Enemies', icon: 'skull' },
    { slug: 'worlds', section_anchor: 'worlds', title_ru: 'Миры и боссы', title_en: 'Worlds and Bosses', icon: 'sword' },
  ],
  hearthhold: [
    { slug: 'overview', section_anchor: 'overview', title_ru: 'Обзор', title_en: 'Overview', icon: 'castle' },
    { slug: 'worldgen', section_anchor: 'worldgen', title_ru: 'Воксельный мир и биомы', title_en: 'Voxel World & Biomes', icon: 'compass' },
    { slug: 'buildings', section_anchor: 'buildings', title_ru: 'Постройки и ремесло', title_en: 'Buildings & Crafting', icon: 'wrench' },
    { slug: 'flora', section_anchor: 'flora', title_ru: '10 видов деревьев', title_en: '10 Tree Species', icon: 'book' },
    { slug: 'roads', section_anchor: 'roads', title_ru: 'Дороги и поиск пути', title_en: 'Roads & WA* Navigation', icon: 'layers' },
    { slug: 'seasons', section_anchor: 'seasons', title_ru: 'Сезоны и погода', title_en: 'Seasons & Weather', icon: 'flame' },
    { slug: 'combat', section_anchor: 'combat', title_ru: 'Разбойники и торговля', title_en: 'Raiders & Trade', icon: 'shield' },
    { slug: 'faq', section_anchor: 'faq', title_ru: 'Частые вопросы', title_en: 'FAQ', icon: 'scroll' },
  ],
};

async function fetchPublicWiki(scope = null) {
  const q = scope ? `&scope=eq.${encodeURIComponent(scope)}` : '';
  const r = await apiFetch(
    `${API}/rest/v1/wiki_articles?select=*&is_published=eq.true${q}&order=sort_order.asc,created_at.asc`,
    { headers: { apikey: KEY } }
  ).catch(() => null);
  if (!r || !r.ok) return [];
  const rows = await r.json().catch(() => []);
  return Array.isArray(rows) ? rows : [];
}

async function fetchPublicGames() {
  const r = await apiFetch(
    `${API}/rest/v1/games?select=slug,title,tagline,tagline_en,page_url,is_published&is_published=eq.true&order=sort_order.asc`,
    { headers: { apikey: KEY } }
  ).catch(() => null);
  if (!r || !r.ok) return [];
  const rows = await r.json().catch(() => []);
  return Array.isArray(rows) ? rows : [];
}

function makeBiSpan(ru, en) {
  return `<span data-l="ru">${esc(ru)}</span><span data-l="en">${esc(en || ru)}</span>`;
}

function renderBiBodyHtml(a) {
  const htmlRu = renderSafeWikiMarkdown(a.body_ru || a.summary_ru || '');
  const htmlEn = renderSafeWikiMarkdown(a.body_en || a.body_ru || a.summary_en || a.summary_ru || '');
  return `<div data-l="ru">${htmlRu}</div><div data-l="en">${htmlEn}</div>`;
}

/**
 * Инициализирует CMS Вики на страницах `/wikipedia/*`:
 *   - подгружает статьи из public.wiki_articles и опубликованные игры;
 *   - обновляет существующие статьи/карточки при совпадении slug;
 *   - добавляет новые статьи и вики-разделы всех будущих игр в сайдбар и карточки;
 *   - по параметрам `?scope=<slug>` и `&article=<article>` открывает вики любой игры!
 */
export async function bootStudioWikiCms({ onDomUpdated } = {}) {
  const sidebar = document.querySelector('.wiki-sidebar');
  const content = document.querySelector('.wiki-content');
  if (!sidebar || !content) return;

  const [articles, games] = await Promise.all([fetchPublicWiki(), fetchPublicGames()]);
  const byScope = new Map();
  for (const a of articles) {
    if (!byScope.has(a.scope)) byScope.set(a.scope, []);
    byScope.get(a.scope).push(a);
  }
  const gameMap = new Map(games.map((g) => [g.slug, g]));

  const params = new URLSearchParams(location.search);
  const scopeParam = (params.get('scope') || '').trim().toLowerCase();
  const articleParam = (params.get('article') || '').trim().toLowerCase();

  const knownBuiltin = new Set(BUILTIN_WIKI_PRESETS.studio.map((p) => p.slug));
  const studioArticles = byScope.get('studio') || [];

  // 1. Обновляем сайдбар: добавляем новые статьи студии и ссылки на вики игр (включая будущие)
  const existingHrefs = new Set(
    [...sidebar.querySelectorAll('a')].map((a) => {
      try { return new URL(a.getAttribute('href'), location.origin).pathname.replace(/\/+$/, ''); }
      catch { return a.getAttribute('href') || ''; }
    })
  );

  for (const a of studioArticles) {
    if (knownBuiltin.has(a.slug)) continue;
    const link = document.createElement('a');
    link.href = `/wikipedia/?scope=studio&article=${encodeURIComponent(a.slug)}`;
    if (scopeParam === 'studio' && articleParam === a.slug) link.classList.add('active');
    link.innerHTML = makeBiSpan(a.title_ru, a.title_en);
    sidebar.appendChild(link);
  }

  // Раздел вики по играм
  const gameScopes = new Map();
  gameScopes.set('byte-blaster', { title: 'Byte Blaster', href: '/byte-blaster/wiki/' });
  gameScopes.set('hearthhold', { title: 'Hearthhold', href: '/Hearthhold/wiki/' });
  for (const g of games) {
    if (g.slug === 'byte-blaster' || g.slug === 'hearthhold') continue;
    gameScopes.set(g.slug, {
      title: g.title || g.slug,
      href: `/wikipedia/?scope=${encodeURIComponent(g.slug)}`,
    });
  }
  for (const s of byScope.keys()) {
    if (s === 'studio' || gameScopes.has(s)) continue;
    gameScopes.set(s, { title: s, href: `/wikipedia/?scope=${encodeURIComponent(s)}` });
  }

  const head = document.createElement('div');
  head.className = 'sidebar-title';
  head.style.marginTop = '18px';
  head.innerHTML = '<span data-l="ru">ВИКИ ИГР</span><span data-l="en">GAME WIKIS</span>';
  sidebar.appendChild(head);
  for (const [slug, info] of gameScopes.entries()) {
    const link = document.createElement('a');
    link.href = info.href;
    if (scopeParam === slug) link.classList.add('active');
    link.textContent = info.title;
    sidebar.appendChild(link);

    const scopedList = byScope.get(slug) || [];
    if (slug !== 'byte-blaster' && slug !== 'hearthhold') {
      for (const a of scopedList) {
        const sub = document.createElement('a');
        sub.href = `/wikipedia/?scope=${encodeURIComponent(slug)}&article=${encodeURIComponent(a.slug)}`;
        if (scopeParam === slug && articleParam === a.slug) sub.classList.add('active');
        sub.innerHTML = `<span data-l="ru">  • ${esc(a.title_ru)}</span><span data-l="en">  • ${esc(a.title_en || a.title_ru)}</span>`;
        sidebar.appendChild(sub);
      }
    }
  }

  const paintDynamicView = (scope, articleSlug) => {
    const scoped = byScope.get(scope) || [];
    const game = gameMap.get(scope);
    const scopeLabelRu = scope === 'studio' ? 'Вики студии' : (game?.title || scope);
    const scopeLabelEn = scope === 'studio' ? 'Studio Wiki' : (game?.title || scope);

    sidebar.querySelectorAll('a.active').forEach((el) => el.classList.remove('active'));

    if (articleSlug) {
      const art = scoped.find((x) => x.slug === articleSlug);
      if (!art) {
        content.innerHTML = `
          <nav class="breadcrumb">
            <a href="/">${makeBiSpan('Главная', 'Home')}</a><span class="bc-sep">/</span>
            <a href="/wikipedia/">${makeBiSpan('Вики', 'Wiki')}</a><span class="bc-sep">/</span>
            <span class="bc-current">${esc(scopeLabelRu)}</span>
          </nav>
          <h1 class="wiki-title">${makeBiSpan('Статья не найдена', 'Article not found')}</h1>
          <div class="wiki-divider"></div>
          <p class="dim">${makeBiSpan('Вернитесь к списку статей или создайте эту статью в админке.', 'Return to the article index or create this article in Admin.')}</p>`;
        if (onDomUpdated) onDomUpdated();
        return;
      }
      document.title = `${art.title_ru} — Pixset Studio`;
      const catRu = art.category_ru || scopeLabelRu;
      const catEn = art.category_en || scopeLabelEn;
      const backHref = scope === 'studio' ? '/wikipedia/' : `/wikipedia/?scope=${encodeURIComponent(scope)}`;
      content.innerHTML = `
        <nav class="breadcrumb">
          <a href="/">${makeBiSpan('Главная', 'Home')}</a><span class="bc-sep">/</span>
          <a href="/wikipedia/">${makeBiSpan('Вики', 'Wiki')}</a><span class="bc-sep">/</span>
          <a href="${esc(backHref)}">${makeBiSpan(scopeLabelRu, scopeLabelEn)}</a><span class="bc-sep">/</span>
          <span class="bc-current">${makeBiSpan(art.title_ru, art.title_en)}</span>
        </nav>
        <div class="wiki-tag">${makeBiSpan(catRu, catEn)}</div>
        <h1 class="wiki-title">${makeBiSpan(art.title_ru, art.title_en)}</h1>
        <div class="wiki-divider"></div>
        ${art.summary_ru || art.summary_en ? `<div class="note">${makeBiSpan(art.summary_ru || '', art.summary_en || art.summary_ru || '')}</div>` : ''}
        <div class="wiki-body reveal visible">${renderBiBodyHtml(art)}</div>`;
      if (onDomUpdated) onDomUpdated();
      return;
    }

    // Индексная страница вики конкретной (будущей) игры
    document.title = `${scopeLabelRu} — Вики — Pixset Studio`;
    content.innerHTML = `
      <nav class="breadcrumb">
        <a href="/">${makeBiSpan('Главная', 'Home')}</a><span class="bc-sep">/</span>
        <a href="/wikipedia/">${makeBiSpan('Вики', 'Wiki')}</a><span class="bc-sep">/</span>
        <span class="bc-current">${esc(scopeLabelRu)}</span>
      </nav>
      <div class="wiki-tag">${makeBiSpan('Вики игры', 'Game Wiki')}</div>
      <h1 class="wiki-title">${esc(scopeLabelRu)} <span>${makeBiSpan('Вики', 'Wiki')}</span></h1>
      <div class="wiki-divider"></div>
      <div class="wiki-body reveal visible">
        <p data-l="ru">${esc(game?.tagline || `База знаний и статьи по игре ${scopeLabelRu}.`)}</p>
        <p data-l="en">${esc(game?.tagline_en || game?.tagline || `Knowledge base and articles for ${scopeLabelEn}.`)}</p>
      </div>
      <div class="wiki-cards">
        ${scoped.length
          ? scoped.map((a) => `
              <a class="wiki-card reveal visible" href="/wikipedia/?scope=${encodeURIComponent(scope)}&article=${encodeURIComponent(a.slug)}">
                <div class="wiki-card-icon">${wikiIconSvg(a.icon || 'book', 26)}</div>
                <div class="wiki-card-title">${makeBiSpan(a.title_ru, a.title_en)}</div>
                <div class="wiki-card-desc">${makeBiSpan(a.summary_ru || 'Открыть статью', a.summary_en || a.summary_ru || 'Read article')}</div>
              </a>`).join('')
          : `<div class="note">${makeBiSpan('Статей по этой игре пока нет — добавьте первую в админке (раздел «Вики»).', 'No articles for this game yet — add the first one in Admin (Wiki section).')}</div>`}
      </div>`;
    if (onDomUpdated) onDomUpdated();
  };

  if (scopeParam) {
    paintDynamicView(scopeParam, articleParam);
    return;
  }

  // 2. Главная /wikipedia/: обновляем встроенные карточки и дописываем новые статьи + карточки новых игр
  const cardsHost = content.querySelector('.wiki-cards');
  const normPath = location.pathname.replace(/\/+$/, '') || '/wikipedia';
  const relSlug = normPath.replace(/^\/wikipedia\/?/, '');

  if (cardsHost && !relSlug) {
    // Обновляем встроенные карточки, если статья переопределена в БД
    const byStudioSlug = new Map(studioArticles.map((a) => [a.slug, a]));
    cardsHost.querySelectorAll('a.wiki-card').forEach((card) => {
      try {
        const cardSlug = new URL(card.getAttribute('href'), location.origin).pathname.replace(/^\/wikipedia\/|\/+$/g, '');
        const ov = byStudioSlug.get(cardSlug);
        if (!ov) return;
        const iconEl = card.querySelector('.wiki-card-icon');
        if (iconEl && ov.icon) iconEl.innerHTML = wikiIconSvg(ov.icon, 26);
        const titleEl = card.querySelector('.wiki-card-title');
        if (titleEl && ov.title_ru) titleEl.innerHTML = makeBiSpan(ov.title_ru, ov.title_en);
        if (ov.summary_ru || ov.summary_en) {
          card.querySelectorAll('.wiki-card-desc').forEach((d) => d.remove());
          const desc = document.createElement('div');
          desc.className = 'wiki-card-desc';
          desc.innerHTML = makeBiSpan(ov.summary_ru || '', ov.summary_en || ov.summary_ru || '');
          card.appendChild(desc);
        }
      } catch { /* ignore */ }
    });

    // Добавляем новые статьи студии, созданные в админке
    for (const a of studioArticles) {
      if (knownBuiltin.has(a.slug)) continue;
      const card = document.createElement('a');
      card.className = 'wiki-card reveal visible';
      card.href = `/wikipedia/?scope=studio&article=${encodeURIComponent(a.slug)}`;
      card.innerHTML = `
        <div class="wiki-card-icon">${wikiIconSvg(a.icon || 'book', 26)}</div>
        <div class="wiki-card-title">${makeBiSpan(a.title_ru, a.title_en)}</div>
        <div class="wiki-card-desc">${makeBiSpan(a.summary_ru || '', a.summary_en || a.summary_ru || '')}</div>`;
      cardsHost.appendChild(card);
    }

    // Добавляем карточки вики игр (Byte Blaster, Hearthhold и все будущие игры)
    for (const [slug, info] of gameScopes.entries()) {
      if (existingHrefs.has(info.href.replace(/\/+$/, ''))) continue;
      const g = gameMap.get(slug);
      const count = (byScope.get(slug) || []).length;
      const card = document.createElement('a');
      card.className = 'wiki-card reveal visible';
      card.href = info.href;
      card.innerHTML = `
        <div class="wiki-card-icon">${wikiIconSvg(slug === 'hearthhold' ? 'castle' : 'gamepad', 26)}</div>
        <div class="wiki-card-title">${esc(info.title)} — ${makeBiSpan('Вики', 'Wiki')}</div>
        <div class="wiki-card-desc">${makeBiSpan(
          g?.tagline || (count ? `Статей в базе: ${count}` : 'Энциклопедия и гайды по игре.'),
          g?.tagline_en || g?.tagline || (count ? `Articles: ${count}` : 'Game encyclopedia & guides.')
        )}</div>`;
      cardsHost.appendChild(card);
    }
  } else if (relSlug) {
    // 3. Встроенная статическая статья (/wikipedia/<relSlug>): применяем правку из БД, если она есть
    const match = studioArticles.find((a) => a.slug === relSlug);
    if (match) {
      const tagEl = content.querySelector('.wiki-tag');
      const titleEl = content.querySelector('.wiki-title');
      const bodyEl = content.querySelector('.wiki-body');
      if (tagEl && (match.category_ru || match.category_en)) {
        tagEl.innerHTML = makeBiSpan(match.category_ru || 'Энциклопедия', match.category_en || 'Encyclopedia');
      }
      if (titleEl && match.title_ru) {
        titleEl.innerHTML = makeBiSpan(match.title_ru, match.title_en);
      }
      if (bodyEl && (match.body_ru || match.body_en)) {
        bodyEl.innerHTML = renderBiBodyHtml(match);
        bodyEl.classList.add('visible');
      }
    }
  }

  if (onDomUpdated) onDomUpdated();
}

/**
 * Применяет статьи из public.wiki_articles к секционным вики игр (/byte-blaster/wiki/, /Hearthhold/wiki/).
 * Если slug/section_anchor совпадает с существующим <section id="..."> — обновляет её содержимое;
 * если статья новая — добавляет новую <section> и пункт в #tocList.
 */
export async function bootSectionWikiCms(scope, { tocListId = 'tocList', articleSelector = 'article.doc', afterUpdate } = {}) {
  const toc = document.getElementById(tocListId);
  const article = document.querySelector(articleSelector);
  if (!toc || !article) return;

  const articles = await fetchPublicWiki(scope);
  if (!articles.length) return;

  for (const a of articles) {
    const rawId = (a.section_anchor || a.slug || '').replace(/^#/, '');
    const secId = rawId.replace(/[^a-z0-9_-]/gi, '-');
    if (!secId) continue;

    let sec = document.getElementById(secId);
    const tocLink = toc.querySelector(`a[href="#${CSS.escape(secId)}"]`);

    if (sec) {
      const h2 = sec.querySelector('h2');
      const h2Icon = h2 ? h2.querySelector('svg') : null;
      const bodyHtml = renderBiBodyHtml(a);
      sec.innerHTML = '';
      const newH2 = document.createElement('h2');
      if (h2Icon) newH2.appendChild(h2Icon.cloneNode(true));
      const spanTitle = document.createElement('span');
      spanTitle.innerHTML = makeBiSpan(a.title_ru, a.title_en);
      newH2.appendChild(spanTitle);
      sec.appendChild(newH2);
      const wrap = document.createElement('div');
      wrap.className = 'wiki-cms-body';
      wrap.innerHTML = bodyHtml;
      sec.appendChild(wrap);
      if (tocLink) {
        tocLink.innerHTML = makeBiSpan(a.title_ru, a.title_en);
      }
    } else {
      sec = document.createElement('section');
      sec.id = secId;
      sec.className = 'rv in';
      sec.innerHTML = `<h2>${wikiIconSvg(a.icon || 'book', 18)}${makeBiSpan(a.title_ru, a.title_en)}</h2>`
        + (a.summary_ru || a.summary_en ? `<div class="note">${makeBiSpan(a.summary_ru || '', a.summary_en || a.summary_ru || '')}</div>` : '')
        + `<div class="wiki-cms-body">${renderBiBodyHtml(a)}</div>`;
      const faq = document.getElementById('faq');
      if (faq && faq.parentElement === article) article.insertBefore(sec, faq);
      else article.appendChild(sec);

      const newLink = document.createElement('a');
      newLink.href = '#' + secId;
      newLink.innerHTML = makeBiSpan(a.title_ru, a.title_en);
      toc.appendChild(newLink);
    }
  }

  if (typeof afterUpdate === 'function') afterUpdate();
}
