// Приводит шапку всех страниц сайта к одному набору пунктов.
//
// Меню копировалось из страницы в страницу руками, и со временем оно разъехалось:
// на «Игроках» пропал «Онлайн», где-то отсутствовала «Вики». Для посетителя это
// выглядит как исчезающие разделы — зашёл в один, а другого больше нет.
//
// Теперь список пунктов живёт ЗДЕСЬ, в одном месте, а скрипт раскладывает его по
// страницам: и в шапку (nav.main), и в мобильное меню (#mobileNav). Текущая
// страница помечается aria-current, соседние пункты не трогаются.
//
// Запуск:  node tools/sync-nav.mjs        (из корня сайта)
//          node tools/sync-nav.mjs --check — только показать расхождения
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKIP = new Set(['node_modules', '.git', 'assets', 'emails', 'supabase', 'tools', 'sdk', 'Hearthhold', 'byte-blaster']);
const CHECK = process.argv.includes('--check');

// Разделы вики. Выпадают списком под пунктом «Вики» — как на главной.
const WIKI = [
  ['/wikipedia/madness-fight-alpha', 'Madness Fight [Alpha]', 'Madness Fight [Alpha]'],
  ['/wikipedia/madness-fight-beta', 'Madness Fight [Beta]', 'Madness Fight [Beta]'],
  ['/wikipedia/first-games', 'Первые игры Pixset', 'The first Pixset games'],
  ['/wikipedia/the-castle', 'The Castle', 'The Castle'],
  ['/wikipedia/the-castle/characters', '— Персонажи', '— Characters'],
  ['/wikipedia/pirate-event', 'Pirate Event', 'Pirate Event'],
  ['/wikipedia/cybersport', 'Кибер-спорт', 'Esports'],
  ['/wikipedia/collaboration', 'Pixset Studio × ORS', 'Pixset Studio × ORS'],
];

// Игры в компактном выпадающем меню «Игры» (синхронизируются с game_tabs в studio.js).
const GAMES = [
  { href: '/byte-blaster/', label: 'Byte Blaster', slug: 'byte-blaster' },
  { href: '/Hearthhold/', label: 'Hearthhold', slug: 'hearthhold' },
];

const CHEV_SVG = '<svg class="chev" viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>';

function navIco(paths) {
  return `<svg class="nav-ico" viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
}

const ICONS = {
  home:    navIco('<path d="M3 10.5L12 3l9 7.5"/><path d="M5 10v10h14V10"/>'),
  about:   navIco('<circle cx="12" cy="12" r="9"/><path d="M12 16v-4"/><path d="M12 8h.01"/>'),
  wiki:    navIco('<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>'),
  games:   navIco('<line x1="6" y1="12" x2="10" y2="12"/><line x1="8" y1="10" x2="8" y2="14"/><line x1="15" y1="13" x2="15.01" y2="13"/><line x1="18" y1="11" x2="18.01" y2="11"/><rect x="2" y="6" width="20" height="12" rx="4"/>'),
  players: navIco('<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>'),
  online:  navIco('<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>'),
  store:   navIco('<path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/>'),
  admin:   navIco('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>'),
  account: navIco('<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>'),
};

// Порядок пунктов шапки. `only` — пункт добавляется лишь на своей странице
// (админка не нужна остальным). `gamesMenu` — компактный список игр.
const ITEMS = [
  { href: '/', ru: 'Главная', en: 'Home', ico: ICONS.home },
  { href: '/#about', ru: 'О нас', en: 'About us', anchorOnHome: '#about', ico: ICONS.about },
  { href: '/wikipedia', ru: 'Вики', en: 'Wiki', sub: WIKI, ico: ICONS.wiki },
  { gamesMenu: true, ru: 'Игры', en: 'Games', games: GAMES, ico: ICONS.games },
  { href: '/players/', ru: 'Игроки', en: 'Players', ico: ICONS.players },
  { href: '/online/', ru: 'Онлайн', en: 'Online', ico: ICONS.online },
  { href: '/store', ru: 'Магазин', en: 'Store', cls: 'cta', ico: ICONS.store },
  { href: '/admin/', ru: 'Админка', en: 'Admin', only: 'admin/index.html', ico: ICONS.admin },
  { href: '/account', ru: 'Аккаунт', en: 'Account', account: true, ico: ICONS.account },
];

function labelHtml(it) {
  if (it.plain) return it.ru;                       // название игры не переводится
  return `<span data-l="ru">${it.ru}</span><span data-l="en">${it.en}</span>`;
}

/** Ссылка «эта страница» — по ней ставим aria-current. */
function isCurrent(it, rel) {
  if (!it.href) return false;
  const page = '/' + rel.replace(/index\.html$/, '');
  const href = it.href.replace(/#.*$/, '');
  if (href === '/') return page === '/';
  return page === href || page === href + '/' || page.replace(/\/$/, '') === href.replace(/\/$/, '');
}

function navHtml(rel, indent) {
  const pad = ' '.repeat(indent);
  const home = rel === 'index.html';
  const out = [];
  for (const it of ITEMS) {
    if (it.only && it.only !== rel) continue;
    if (it.gamesMenu) {
      const links = it.games.map((g) => `${pad}    <a href="${g.href}" data-game-tab="${g.slug}">${g.label}</a>`).join('\n');
      out.push(`${pad}<span class="has-sub" data-games-menu>`
        + `\n${pad}  <button type="button" class="nav-trigger" aria-haspopup="true" aria-expanded="false">${it.ico}${labelHtml(it)}${CHEV_SVG}</button>`
        + `\n${pad}  <span class="sub" data-game-tabs-host>\n${links}\n${pad}  </span>`
        + `\n${pad}</span>`);
      continue;
    }
    // На главной якорь «О нас» ведёт вниз по странице, с остальных — на главную.
    const href = (home && it.anchorOnHome) ? it.anchorOnHome : it.href;
    const cur = isCurrent(it, rel) ? ' aria-current="page"' : '';
    const cls = it.cls ? ` class="${it.cls}"` : '';
    const gt = it.gameTab ? ` data-game-tab="${it.gameTab}"` : '';
    if (it.sub) {
      const subs = it.sub.map(([h, ru, en]) => {
        const same = ru === en;
        const inner = same ? ru : `<span data-l="ru">${ru}</span><span data-l="en">${en}</span>`;
        return `${pad}    <a href="${h}">${inner}</a>`;
      }).join('\n');
      out.push(`${pad}<span class="has-sub">`
        + `\n${pad}  <a href="${href}"${cur}>${it.ico}<span data-l="ru">${it.ru} ▾</span><span data-l="en">${it.en} ▾</span></a>`
        + `\n${pad}  <span class="sub">\n${subs}\n${pad}  </span>`
        + `\n${pad}</span>`);
      continue;
    }
    if (it.account) {
      out.push(`${pad}<a href="${href}"${cur}><span data-account-label>${it.ico}${labelHtml(it)}</span></a>`);
      continue;
    }
    out.push(`${pad}<a href="${href}"${cls}${gt}${cur}>${it.ico}${labelHtml(it)}</a>`);
  }
  return out.join('\n');
}

function mobileHtml(rel) {
  const home = rel === 'index.html';
  const out = [];
  for (const it of ITEMS) {
    if (it.only && it.only !== rel) continue;
    if (it.gamesMenu) {
      const links = it.games.map((g) => `      <a href="${g.href}" data-game-tab="${g.slug}">${g.label}</a>`).join('\n');
      out.push(`  <span class="mob-group" data-games-menu-mobile>`
        + `\n    <button type="button" class="mob-group-btn" aria-expanded="false"><span class="mob-ico-wrap">${it.ico}${labelHtml(it)}</span>${CHEV_SVG}</button>`
        + `\n    <span class="mob-sub" data-game-tabs-host hidden>\n${links}\n    </span>`
        + `\n  </span>`);
      continue;
    }
    const href = (home && it.anchorOnHome) ? it.anchorOnHome : it.href;
    const gt = it.gameTab ? ` data-game-tab="${it.gameTab}"` : '';
    if (it.account) {
      out.push(`  <a href="${href}"><span class="mob-ico-wrap" data-account-label>${it.ico}${labelHtml(it)}</span></a>`);
      continue;
    }
    out.push(`  <a href="${href}"${gt}><span class="mob-ico-wrap">${it.ico}${labelHtml(it)}</span></a>`);
  }
  return out.join('\n');
}

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.has(e.name) || e.name.startsWith('.')) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.name.endsWith('.html')) out.push(p);
  }
  return out;
}

let touched = 0, skipped = 0;
for (const file of walk(ROOT)) {
  const rel = path.relative(ROOT, file).split(path.sep).join('/');
  let src = fs.readFileSync(file, 'utf8');
  const navRe = /(<nav class="main"[^>]*>)([\s\S]*?)(<\/nav>)/;
  const m = src.match(navRe);
  if (!m) { skipped++; continue; }

  const indent = (m[2].match(/\n(\s*)\S/) || [, '      '])[1].length;
  let next = src.replace(navRe, (_, open, __, close) =>
    open + '\n' + navHtml(rel, indent) + '\n' + ' '.repeat(Math.max(0, indent - 2)) + close);

  next = next.replace(/(<div id="mobileNav">)([\s\S]*?)(\n<\/div>)/,
    (_, open, __, close) => open + '\n' + mobileHtml(rel) + close);

  if (next === src) continue;
  touched++;
  if (!CHECK) fs.writeFileSync(file, next, 'utf8');
  console.log((CHECK ? 'разошлось: ' : 'обновлено: ') + rel);
}
console.log(`\nстраниц с меню обновлено: ${touched}; без меню пропущено: ${skipped}`);
