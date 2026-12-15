/* Pixset Studio — общие куски интерфейса аккаунта.
 *
 * Живёт отдельным модулем, потому что аккаунт и админка есть на сайтах
 * студии, Byte Blaster и Hearthhold — и они обязаны быть наполнены одинаково.
 * Всё, что иначе пришлось бы копировать (бейджи у ника, список стран,
 * подписи и иконки статистики), лежит здесь; страницы отличаются только вёрсткой.
 */
import { supabase, searchPlayers } from '/byte-blaster/assets/pixset-auth.js?v=822f1690';
import { formatHearthholdWorldType } from './pixset-store-utils.js';

/** Язык страницы. Все площадки держат его в одном атрибуте на <html>. */
export function uiLang() {
  return document.documentElement.getAttribute('data-site-lang') === 'en' ? 'en' : 'ru';
}
const L = (ru, en) => (uiLang() === 'en' ? en : ru);

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const icoSvg = (inner) =>
  `<svg class="stat-ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;

const GAME_FALLBACK_SVG =
  '<svg class="gico-svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
  + '<rect x="2" y="6" width="20" height="12" rx="4"/><path d="M6 12h4M8 10v4"/><circle cx="15.5" cy="11" r="1"/><circle cx="17.5" cy="13" r="1"/></svg>';

/* ── Страны ──────────────────────────────────────────────────────────────
   Коды ISO 3166-1 alpha-2 целиком: игрок может жить где угодно, и «страны нет
   в списке» — плохой ответ. Названия берёт сам браузер (Intl.DisplayNames). */
export const COUNTRY_CODES = [
  'AD','AE','AF','AG','AI','AL','AM','AO','AQ','AR','AS','AT','AU','AW','AX','AZ',
  'BA','BB','BD','BE','BF','BG','BH','BI','BJ','BL','BM','BN','BO','BQ','BR','BS',
  'BT','BV','BW','BY','BZ','CA','CC','CD','CF','CG','CH','CI','CK','CL','CM','CN',
  'CO','CR','CU','CV','CW','CX','CY','CZ','DE','DJ','DK','DM','DO','DZ','EC','EE',
  'EG','EH','ER','ES','ET','FI','FJ','FK','FM','FO','FR','GA','GB','GD','GE','GF',
  'GG','GH','GI','GL','GM','GN','GP','GQ','GR','GS','GT','GU','GW','GY','HK','HM',
  'HN','HR','HT','HU','ID','IE','IL','IM','IN','IO','IQ','IR','IS','IT','JE','JM',
  'JO','JP','KE','KG','KH','KI','KM','KN','KP','KR','KW','KY','KZ','LA','LB','LC',
  'LI','LK','LR','LS','LT','LU','LV','LY','MA','MC','MD','ME','MF','MG','MH','MK',
  'ML','MM','MN','MO','MP','MQ','MR','MS','MT','MU','MV','MW','MX','MY','MZ','NA',
  'NC','NE','NF','NG','NI','NL','NO','NP','NR','NU','NZ','OM','PA','PE','PF','PG',
  'PH','PK','PL','PM','PN','PR','PS','PT','PW','PY','QA','RE','RO','RS','RU','RW',
  'SA','SB','SC','SD','SE','SG','SH','SI','SJ','SK','SL','SM','SN','SO','SR','SS',
  'ST','SV','SX','SY','SZ','TC','TD','TF','TG','TH','TJ','TK','TL','TM','TN','TO',
  'TR','TT','TV','TW','TZ','UA','UG','UM','US','UY','UZ','VA','VC','VE','VG','VI',
  'VN','VU','WF','WS','YE','YT','ZA','ZM','ZW',
];

const nameCache = {};
function displayNames(lang) {
  if (!nameCache[lang]) {
    try { nameCache[lang] = new Intl.DisplayNames([lang], { type: 'region' }); }
    catch { nameCache[lang] = null; }
  }
  return nameCache[lang];
}

/** Название страны на языке страницы. Без кода в списке — вернём сам код. */
export function countryName(code, lang = uiLang()) {
  const cc = String(code || '').toUpperCase();
  if (!/^[A-Z]{2}$/.test(cc)) return '';
  const dn = displayNames(lang);
  try { return (dn && dn.of(cc)) || cc; } catch { return cc; }
}

/** Флаг страны из пары региональных букв ISO 3166-1 alpha-2.
 *  На всех ОС (включая Windows) рисуется встроенным векторным шрифтом
 *  Twemoji Country Flags. */
export function countryFlag(code) {
  const cc = String(code || '').toUpperCase();
  if (!/^[A-Z]{2}$/.test(cc)) return '';
  return String.fromCodePoint(0x1F1E6 + cc.charCodeAt(0) - 65, 0x1F1E6 + cc.charCodeAt(1) - 65);
}

/** Страны, отсортированные по названию на текущем языке. */
export function countryOptions(lang = uiLang()) {
  return COUNTRY_CODES
    .map((code) => ({ code, name: countryName(code, lang) }))
    .sort((a, b) => a.name.localeCompare(b.name, lang));
}

/* ── Показатели игр ──────────────────────────────────────────────────────
   Что игра публикует о своём игроке и как это называется по-человечески.
   Один список на два места: публичный профиль рисует по нему карточки, а
   админка предлагает эти же поля как условие выдачи бейджа. */
export const STAT_GROUPS = [
  {
    games: ['hearthhold'],
    ru: 'Поселение Hearthhold', en: 'Hearthhold Settlement',
    fields: [
      {
        key: 'ach',
        ico: icoSvg('<path d="M6 9H4a2 2 0 0 1-2-2V5h4M18 9h2a2 2 0 0 0 2-2V5h-4"/><path d="M6 4h12v6a6 6 0 0 1-12 0V4z"/><path d="M12 16v5M8 21h8"/>'),
        max: 'achMax',
        ru: 'Достижения', en: 'Achievements',
      },
      {
        key: 'saves',
        ico: icoSvg('<path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/><path d="M9 20v-6h6v6"/>'),
        ru: 'Поселений основано', en: 'Settlements founded',
      },
      {
        key: 'bestPopulation',
        ico: icoSvg('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>'),
        ru: 'Максимум жителей', en: 'Peak population',
      },
      {
        key: 'bestDay',
        ico: icoSvg('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>'),
        ru: 'Рекорд прожитых дней', en: 'Best survival day',
      },
      {
        key: 'bestYear',
        ico: icoSvg('<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>'),
        ru: 'Год самой долгой колонии', en: 'Longest colony year',
      },
      {
        key: 'worlds',
        ico: icoSvg('<circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8M3.6 15h16.8M12 3a14.5 14.5 0 0 1 0 18M12 3a14.5 14.5 0 0 0 0 18"/>'),
        ru: 'Освоено биомов', en: 'Biomes explored',
      },
      {
        key: 'score',
        ico: icoSvg('<path d="M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 21 12 17.77 5.82 21 7 14.14 2 9.27l6.91-1.01z"/>'),
        ru: 'Лучший рейтинг колонии', en: 'Best colony score',
      },
      {
        key: 'playtime',
        ico: icoSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
        ru: 'Времени в игре', en: 'Time played', fmt: 'minutes',
      },
    ],
  },
  {
    games: ['hearthhold'],
    ru: 'Параметры колонии', en: 'Colony parameters',
    fields: [
      {
        key: 'latestVillage',
        ico: icoSvg('<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/>'),
        ru: 'Последнее поселение', en: 'Latest settlement', fmt: 'text',
      },
      {
        key: 'latestWorldType',
        ico: icoSvg('<circle cx="12" cy="12" r="9"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88"/>'),
        ru: 'Последний биом', en: 'Latest biome', fmt: 'worldType',
      },
      {
        key: 'maxTier',
        ico: icoSvg('<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>'),
        ru: 'Макс. уровень поселения', en: 'Max settlement tier',
      },
      {
        key: 'maxBuildings',
        ico: icoSvg('<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4M8 6h.01M16 6h.01M8 10h.01M16 10h.01M8 14h.01M16 14h.01"/>'),
        ru: 'Зданий в поселении', en: 'Peak buildings built',
      },
      {
        key: 'wintersSurvived',
        ico: icoSvg('<line x1="12" y1="2" x2="12" y2="22"/><line x1="2" y1="12" x2="22" y2="12"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/><line x1="19.07" y1="4.93" x2="4.93" y2="19.07"/>'),
        ru: 'Пережито зим', en: 'Winters survived',
      },
      {
        key: 'raidsRepelled',
        ico: icoSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>'),
        ru: 'Отражено набегов', en: 'Raids repelled',
      },
      {
        key: 'totalTrades',
        ico: icoSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v10M9 10h6"/>'),
        ru: 'Торговых сделок', en: 'Trades completed',
      },
      {
        key: 'maxHardcoreDay',
        ico: icoSvg('<path d="M12 2c1 4-2 6-2 9a4 4 0 0 0 8 0c0-4-3-6-6-9z"/><path d="M8 14a4 4 0 0 0 8 0"/>'),
        ru: 'Дней на хардкоре', en: 'Best hardcore day',
      },
    ],
  },
  {
    games: ['byte-blaster'],
    ru: 'Прохождение', en: 'Campaign',
    fields: [
      { key: 'levels', ico: icoSvg('<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>'), max: 'levelsMax', ru: 'Уровни кампании', en: 'Campaign levels' },
      { key: 'hardcore', ico: icoSvg('<path d="M12 2l7 4v6c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6l7-4z"/><path d="M12 8v4M12 16h.01"/>'), max: 'hardcoreMax', ru: 'Уровни в хардкоре', en: 'Hardcore levels' },
      { key: 'worlds', ico: icoSvg('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a13 13 0 0 1 0 18M12 3a13 13 0 0 0 0 18"/>'), max: 'worldsMax', ru: 'Открыто миров', en: 'Worlds reached' },
      { key: 'bosses', ico: icoSvg('<circle cx="12" cy="12" r="9"/><path d="M9 10h.01M15 10h.01M9 15h6"/>'), max: 'bossesMax', ru: 'Побеждено боссов', en: 'Bosses defeated' },
      { key: 'bossesHard', ico: icoSvg('<polygon points="12 2 15 8 22 9 17 14 18 21 12 18 6 21 7 14 2 9 9 8"/>'), max: 'bossesMax', ru: 'Боссы в хардкоре', en: 'Bosses on hardcore' },
      { key: 'stars', ico: icoSvg('<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26"/>'), max: 'starsMax', ru: 'Собрано звёзд', en: 'Stars collected' },
      { key: 'stars3', ico: icoSvg('<path d="M12 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2 2-5z"/>'), ru: 'Уровней на три звезды', en: 'Levels at three stars' },
      { key: 'crystals', ico: icoSvg('<polygon points="12 2 20 12 12 22 4 12"/>'), max: 'crystalsMax', ru: 'Кристаллы данных', en: 'Data crystals' },
      { key: 'rainbow', ico: icoSvg('<path d="M4 17a8 8 0 0 1 16 0"/><path d="M7 17a5 5 0 0 1 10 0"/>'), max: 'rainbowMax', ru: 'Радужные осколки', en: 'Rainbow shards' },
      { key: 'ach', ico: icoSvg('<path d="M6 9H4a2 2 0 0 1-2-2V5h4M18 9h2a2 2 0 0 0 2-2V5h-4"/><path d="M6 4h12v6a6 6 0 0 1-12 0V4z"/><path d="M12 16v5M8 21h8"/>'), max: 'achMax', ru: 'Достижения', en: 'Achievements' },
      { key: 'logs', ico: icoSvg('<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>'), max: 'logsMax', ru: 'Записи сюжетного архива', en: 'Story archive entries' },
      { key: 'completion', ico: icoSvg('<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>'), ruleOnly: true,
        ru: 'Игра пройдена (1 = 100%)', en: 'Game completed (1 = 100%)' },
    ],
  },
  {
    games: ['byte-blaster'],
    ru: 'Рекорды', en: 'Records',
    fields: [
      { key: 'score', ico: icoSvg('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>'), ru: 'Очков за всё время', en: 'Score all-time' },
      { key: 'bestAdv', ico: icoSvg('<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/>'), ru: 'Лучший забег в кампании', en: 'Best campaign run' },
      { key: 'bestInf', ico: icoSvg('<path d="M18.178 8c5.096 0 5.096 8 0 8-5.095 0-7.133-8-12.739-8-4.585 0-4.585 8 0 8 5.606 0 7.644-8 12.74-8z"/>'), ru: 'Рекорд в бесконечном', en: 'Best endless run' },
      { key: 'coins', ico: icoSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v10M9 10h6"/>'), ru: 'Собрано монет', en: 'Coins collected' },
      { key: 'playtime', ico: icoSvg('<circle cx="12" cy="12" r="9"/><polyline points="12 6 12 12 16 14"/>'), ru: 'Времени в игре', en: 'Time played', fmt: 'time' },
    ],
  },
  {
    games: ['byte-blaster'],
    ru: 'Боевой почерк', en: 'Combat record',
    fields: [
      { key: 'kills', ico: icoSvg('<circle cx="12" cy="12" r="9"/><line x1="12" y1="2" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="22"/><line x1="2" y1="12" x2="6" y2="12"/><line x1="18" y1="12" x2="22" y2="12"/>'), ru: 'Побеждено врагов', en: 'Enemies defeated' },
      { key: 'stompKills', ico: icoSvg('<path d="M12 3v12M7 10l5 5 5-5"/><path d="M5 20h14"/>'), ru: 'Врагов — прыжком', en: 'Enemies — stomped' },
      { key: 'blasterKills', ico: icoSvg('<polygon points="13 2 3 14 12 14 11 22 21 10 12 10"/>'), ru: 'Врагов — из бластера', en: 'Enemies — blasted' },
      { key: 'burnKills', ico: icoSvg('<path d="M12 2c1 4-2 6-2 9a4 4 0 0 0 8 0c0-4-3-6-6-9z"/><path d="M8 14a4 4 0 0 0 8 0"/>'), ru: 'Врагов — огнём', en: 'Enemies — burned' },
      { key: 'freezeKills', ico: icoSvg('<line x1="12" y1="2" x2="12" y2="22"/><line x1="2" y1="12" x2="22" y2="12"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/><line x1="19.07" y1="4.93" x2="4.93" y2="19.07"/>'), ru: 'Врагов — льдом', en: 'Enemies — frozen' },
      { key: 'perfect', ico: icoSvg('<polyline points="20 6 9 17 4 12"/>'), ru: 'Идеальных уровней', en: 'Flawless levels' },
      { key: 'streak', ico: icoSvg('<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>'), ru: 'Серия без смертей', en: 'No-death streak' },
      { key: 'deaths', ico: icoSvg('<circle cx="12" cy="12" r="9"/><path d="M15 9l-6 6M9 9l6 6"/>'), ru: 'Смертей за всё время', en: 'Deaths all-time' },
      { key: 'jumps', ico: icoSvg('<polyline points="17 11 12 6 7 11"/><polyline points="17 18 12 13 7 18"/>'), ru: 'Прыжков сделано', en: 'Jumps made' },
    ],
  },
];

/** Название показателя по ключу; учитывает игру, если передан gameSlug. */
export function statLabel(key, lang = uiLang(), gameSlug = null) {
  const groups = gameSlug
    ? STAT_GROUPS.filter((g) => !g.games || g.games.includes(gameSlug))
    : STAT_GROUPS;
  for (const group of groups) {
    const f = group.fields.find((x) => x.key === key);
    if (f) return lang === 'en' ? f.en : f.ru;
  }
  for (const group of STAT_GROUPS) {
    const f = group.fields.find((x) => x.key === key);
    if (f) return lang === 'en' ? f.en : f.ru;
  }
  return key;
}

/* ── Бейджи ──────────────────────────────────────────────────────────────
   Рядом с ником бейдж живёт КАРТИНКОЙ: подпись там не помещается.
   Развёрнутый вид с названием и объяснением — только в профиле (badgeRowHtml). */

export function badgeChipHtml(b) {
  const title = L(b.title_ru, b.title_en) || b.slug;
  const inner = /^data:image\/(png|jpeg|webp);base64,/.test(b.icon_url || '')
    ? `<img alt="${esc(title)}" src="${esc(b.icon_url)}">`
    : `<i style="background:${esc(b.color || '#ffd400')}"></i>`;
  return `<span class="nbdg" title="${esc(title)}">${inner}</span>`;
}

export function badgeRowHtml(b) {
  const title = L(b.title_ru, b.title_en) || b.slug;
  const hint = L(b.hint_ru, b.hint_en) || '';
  const icon = /^data:image\/(png|jpeg|webp);base64,/.test(b.icon_url || '')
    ? `<img alt="" src="${esc(b.icon_url)}">`
    : `<i style="background:${esc(b.color || '#ffd400')}"></i>`;
  const style = b.color ? ` style="border-color:${esc(b.color)}"` : '';
  return `<div class="bdg"${style}${hint ? ` title="${esc(hint)}"` : ''}>
    ${icon}<b>${esc(title)}</b>${hint ? `<span class="bdg-hint">${esc(hint)}</span>` : ''}
  </div>`;
}

const nickCache = new Map();

export async function nickBadges(nicknames) {
  const names = [...new Set((nicknames || []).filter(Boolean))];
  const missing = names.filter((n) => !nickCache.has(n));

  if (missing.length) {
    const { data, error } = await supabase
      .from('nick_badges')
      .select('nickname, slug, title_ru, title_en, icon_url, color, nick_forced, sort_order')
      .in('nickname', missing)
      .order('sort_order')
      .order('nick_forced', { ascending: false })
      .order('granted_at');
    if (!error) {
      missing.forEach((n) => nickCache.set(n, []));
      (data || []).forEach((row) => { (nickCache.get(row.nickname) || []).push(row); });
    }
  }
  return new Map(names.map((n) => [n, nickCache.get(n) || []]));
}

export function forgetNickBadges(nickname) {
  if (nickname) nickCache.delete(nickname);
  else nickCache.clear();
}

export async function paintNickBadges(root = document) {
  const nodes = [...root.querySelectorAll('[data-nick]')].filter((n) => n.dataset.nick);
  if (!nodes.length) return;

  const map = await nickBadges(nodes.map((n) => n.dataset.nick));
  nodes.forEach((node) => {
    const list = map.get(node.dataset.nick) || [];
    const html = list.length ? `<span class="nbdgs">${list.map(badgeChipHtml).join('')}</span>` : '';
    const old = node.querySelector(':scope > .nbdgs');
    if (old && old.outerHTML === html) return;
    if (old) old.remove();
    if (html) node.insertAdjacentHTML('beforeend', ' ' + html);
  });
}

document.addEventListener('pixset:lang', () => { paintNickBadges().catch(() => {}); });

/* ── Разделы длинной страницы ──────────────────────────────────────────── */
export function pageSections(root) {
  if (!root || root.dataset.sectioned) return;
  const heads = [...root.querySelectorAll('[data-sect]')];
  if (heads.length < 2) return;
  root.dataset.sectioned = '1';

  const order = [];
  const boxes = new Map();

  heads.forEach((head) => {
    const key = head.dataset.sect;
    if (!boxes.has(key)) {
      const box = document.createElement('div');
      box.className = 'sect';
      box.dataset.sect = key;
      box.dataset.title = head.dataset.sectTitle || key;
      box.dataset.titleEn = head.dataset.sectTitleEn || head.dataset.sectTitle || key;
      boxes.set(key, box);
      order.push(key);
      head.parentNode.insertBefore(box, head);
    }
    const box = boxes.get(key);
    let node = head;
    const chunk = [];
    while (node) {
      chunk.push(node);
      node = node.nextElementSibling;
      if (node && node.hasAttribute('data-sect')) break;
    }
    chunk.forEach((n) => box.appendChild(n));
  });

  const nav = document.createElement('div');
  nav.className = 'sectnav';
  order.forEach((key) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.go = key;
    nav.appendChild(b);
  });
  root.insertBefore(nav, root.firstChild);

  function paintTitles() {
    nav.querySelectorAll('button[data-go]').forEach((b) => {
      const box = boxes.get(b.dataset.go);
      b.textContent = uiLang() === 'en' ? box.dataset.titleEn : box.dataset.title;
    });
  }
  paintTitles();
  document.addEventListener('pixset:lang', paintTitles);

  function show(key) {
    const target = boxes.has(key) ? key : order[0];
    boxes.forEach((box, id) => { box.hidden = id !== target; });
    nav.querySelectorAll('button').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.go === target));
    });
    return target;
  }

  nav.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-go]');
    if (!b) return;
    show(b.dataset.go);
    history.replaceState(null, '', '#' + b.dataset.go);
    root.scrollIntoView({ block: 'start', behavior: 'smooth' });
  });

  show(location.hash.replace('#', ''));
  window.addEventListener('hashchange', () => show(location.hash.replace('#', '')));
}

/** Прежнее имя: админки обеих площадок зовут функцию так. */
export const adminSections = pageSections;

/* ── Подсказки ника ────────────────────────────────────────────────────── */
export function attachNickSuggest(input, onPick) {
  if (!input || input.dataset.nickSuggest) return;
  input.dataset.nickSuggest = '1';
  input.setAttribute('autocomplete', 'off');

  const box = document.createElement('div');
  box.className = 'nick-suggest';
  box.style.cssText = 'position:absolute;z-index:60;display:none;max-height:240px;overflow-y:auto;'
    + 'background:var(--bg-2, #14141b);border:1px solid var(--line, rgba(255,255,255,.2));'
    + 'border-radius:8px;min-width:180px;box-shadow:0 8px 24px rgba(0,0,0,.35)';
  document.body.appendChild(box);

  let seq = 0, items = [], active = -1;

  const place = () => {
    const r = input.getBoundingClientRect();
    box.style.left = (r.left + window.scrollX) + 'px';
    box.style.top = (r.bottom + window.scrollY + 4) + 'px';
    box.style.width = r.width + 'px';
  };
  const close = () => { box.style.display = 'none'; active = -1; };

  const paint = () => {
    if (!items.length) { close(); return; }
    box.innerHTML = items.map((p, i) => `
      <div data-i="${i}" style="display:flex;align-items:center;gap:10px;padding:8px 10px;cursor:pointer;${
        i === active ? 'background:rgba(127,127,127,.18);' : ''}">
        ${/^data:image\//.test(p.avatar_url || '')
          ? `<img alt="" src="${esc(p.avatar_url)}" style="width:24px;height:24px;border-radius:50%;object-fit:cover">`
          : `<span style="width:24px;height:24px;border-radius:50%;display:grid;place-items:center;
               background:rgba(127,127,127,.2);font-size:12px">${esc((p.nickname || '?').charAt(0).toUpperCase())}</span>`}
        <span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(p.nickname)}</span>
      </div>`).join('');
    place();
    box.style.display = 'block';
    box.querySelectorAll('[data-i]').forEach((el) => {
      el.onmousedown = (ev) => {
        ev.preventDefault();
        choose(Number(el.dataset.i));
      };
    });
  };

  const choose = (i) => {
    const p = items[i];
    if (!p) return;
    input.value = p.nickname;
    close();
    input.dispatchEvent(new Event('change', { bubbles: true }));
    if (typeof onPick === 'function') onPick(p);
  };

  const look = async () => {
    const q = input.value.trim();
    if (q.length < 2) { items = []; close(); return; }
    const mine = ++seq;
    let rows = [];
    try { rows = await searchPlayers(q, 8); } catch { rows = []; }
    if (mine !== seq) return;
    items = rows; active = -1; paint();
  };

  let timer = 0;
  input.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(look, 220); });
  input.addEventListener('focus', () => { if (items.length) paint(); });
  input.addEventListener('blur', () => setTimeout(close, 120));
  input.addEventListener('keydown', (ev) => {
    if (box.style.display === 'none') return;
    if (ev.key === 'ArrowDown') { active = Math.min(active + 1, items.length - 1); paint(); ev.preventDefault(); }
    else if (ev.key === 'ArrowUp') { active = Math.max(active - 1, 0); paint(); ev.preventDefault(); }
    else if (ev.key === 'Enter' && active >= 0) { choose(active); ev.preventDefault(); }
    else if (ev.key === 'Escape') close();
  });
  window.addEventListener('resize', place);
  window.addEventListener('scroll', () => { if (box.style.display !== 'none') place(); }, true);
}

/** Подсказки сразу всем полям с ником на странице. */
export function nickSuggestAll(root = document) {
  root.querySelectorAll('[data-nick-input]').forEach((el) => attachNickSuggest(el));
}

/* ── Сравнение двух игроков ────────────────────────────────────────────── */
export function compareTableHtml(mine, theirs, gameSlug) {
  const pick = (prof) => {
    const games = (prof && Array.isArray(prof.games)) ? prof.games : [];
    const g = gameSlug ? games.filter((x) => x.game_slug === gameSlug)[0] : games[0];
    return (g && g.data) || {};
  };
  const a = pick(mine), b = pick(theirs);
  const fmt = (f, v) => {
    if (v == null || v === '') return '—';
    if (f.fmt === 'text') return String(v);
    if (f.fmt === 'worldType') return formatHearthholdWorldType(v, uiLang()) || '—';
    if (f.fmt === 'time') return Math.round(Number(v) / 3600) + ' ' + L('ч', 'h');
    if (f.fmt === 'minutes') {
      const m = Number(v) || 0;
      return m >= 60
        ? Math.floor(m / 60) + ' ' + L('ч', 'h') + (m % 60 ? ' ' + (m % 60) + ' ' + L('м', 'm') : '')
        : m + ' ' + L('мин', 'm');
    }
    return Number(v).toLocaleString(uiLang() === 'en' ? 'en-US' : 'ru-RU');
  };

  const groups = gameSlug
    ? STAT_GROUPS.filter((grp) => !grp.games || grp.games.includes(gameSlug))
    : STAT_GROUPS;

  const rows = [];
  (groups.length ? groups : STAT_GROUPS).forEach((grp) => {
    grp.fields.forEach((f) => {
      if (f.ruleOnly) return;
      const va = a[f.key], vb = b[f.key];
      if ((va == null || va === '') && (vb == null || vb === '')) return;
      const isText = f.fmt === 'text' || f.fmt === 'worldType';
      const na = isText ? 0 : Number(va || 0), nb = isText ? 0 : Number(vb || 0);
      const win = isText || na === nb ? '' : (na > nb ? 'a' : 'b');
      rows.push(`<tr>
        <td style="text-align:left;padding:6px 10px;${win === 'a' ? 'color:var(--y,#7fdc7f)' : ''}">${esc(fmt(f, va))}</td>
        <th style="font-weight:400;padding:6px 10px;white-space:nowrap"><span class="dim">${
          esc(uiLang() === 'en' ? f.en : f.ru)}</span></th>
        <td style="text-align:right;padding:6px 10px;${win === 'b' ? 'color:var(--y,#7fdc7f)' : ''}">${esc(fmt(f, vb))}</td>
      </tr>`);
    });
  });

  if (!rows.length) {
    return `<p class="dim">${esc(L('Сравнивать пока нечего: ни у кого нет опубликованного прогресса.',
      'Nothing to compare yet: neither player has published progress.'))}</p>`;
  }
  return `<table style="width:100%;border-collapse:collapse;font-size:14px">
    <thead><tr>
      <th style="text-align:left;padding:6px 10px">${esc((mine && mine.nickname) || '—')}</th>
      <th style="padding:6px 10px"></th>
      <th style="text-align:right;padding:6px 10px">${esc((theirs && theirs.nickname) || '—')}</th>
    </tr></thead>
    <tbody>${rows.join('')}</tbody>
  </table>`;
}

/* ── Список, который можно переставить ─────────────────────────────────── */
export function sortableRows(box, onOrder) {
  if (!box) return;
  const rows = () => [...box.children].filter((el) => el.dataset && el.dataset.sortKey);
  const keys = () => rows().map((el) => el.dataset.sortKey);
  const renumber = () => rows().forEach((el, i) => {
    const n = el.querySelector('[data-sort-num]');
    if (n) n.textContent = String(i + 1);
  });

  let moving = null;
  let before = [];

  box.querySelectorAll('[data-drag]').forEach((handle) => {
    handle.style.touchAction = 'none';
    handle.style.cursor = 'grab';
    handle.style.userSelect = 'none';

    handle.onpointerdown = (ev) => {
      const row = handle.closest('[data-sort-key]');
      if (!row || row.parentNode !== box) return;
      moving = row;
      before = keys();
      row.style.opacity = '0.55';
      handle.style.cursor = 'grabbing';
      try { handle.setPointerCapture(ev.pointerId); } catch { /* не поддержано */ }
      ev.preventDefault();
    };

    handle.onpointermove = (ev) => {
      if (!moving) return;
      const under = document.elementFromPoint(ev.clientX, ev.clientY);
      const over = under && under.closest ? under.closest('[data-sort-key]') : null;
      if (!over || over === moving || over.parentNode !== box) return;
      const rect = over.getBoundingClientRect();
      box.insertBefore(moving, ev.clientY > rect.top + rect.height / 2 ? over.nextSibling : over);
      renumber();
    };

    const drop = () => {
      if (!moving) return;
      moving.style.opacity = '';
      handle.style.cursor = 'grab';
      moving = null;
      renumber();
      const now = keys();
      if (now.join(' ') !== before.join(' ')) onOrder(now);
    };
    handle.onpointerup = drop;
    handle.onpointercancel = drop;
  });

  renumber();
}

/* ── Иконка игры ───────────────────────────────────────────────────────── */
export function gameIconHtml(url, title, px = 30) {
  const safe = /^(\/[^/]|https:\/\/|data:image\/(png|jpeg|webp);base64,)/.test(url || '');
  const box = `width:${px}px;height:${px}px;flex:0 0 ${px}px;border-radius:6px;`
    + 'overflow:hidden;display:grid;place-items:center;border:1px solid var(--line, rgba(255,255,255,.2));'
    + 'background:rgba(127,127,127,.12);line-height:1';
  const fallback = `<span class="gico-fb" style="${safe ? 'display:none;' : 'display:grid;'}place-items:center;width:100%;height:100%">${GAME_FALLBACK_SVG}</span>`;
  const inner = safe
    ? `<img alt="" src="${esc(url)}" style="width:100%;height:100%;object-fit:cover;display:block"
            onerror="this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='grid'">${fallback}`
    : fallback;
  return `<span class="gico" title="${esc(title || '')}" style="${box}">${inner}</span>`;
}
