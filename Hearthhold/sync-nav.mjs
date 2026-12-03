// Приводит шапку и служебные ссылки всех страниц раздела Hearthhold к единому виду.
// Включает все разделы по аналогии с Byte Blaster, кроме онлайн/мультиплеерных
// («Игроки» и «Серверы» отсутствуют, так как Hearthhold — одиночная игра).
//
// Запуск:  node public/Hearthhold/sync-nav.mjs
//          node public/Hearthhold/sync-nav.mjs --check
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const SKIP = new Set(['node_modules', '.git', 'assets', 'game']);
const CHECK = process.argv.includes('--check');

function navIco(paths) {
  return `<svg class="nav-ico" viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
}

const ICONS = {
  home:     navIco('<path d="M3 10.5L12 3l9 7.5"/><path d="M5 10v10h14V10"/>'),
  wiki:     navIco('<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>'),
  records:  navIco('<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2z"/>'),
  download: navIco('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>'),
  updates:  navIco('<path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z"/>'),
  music:    navIco('<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>'),
  archive:  navIco('<polyline points="21 8 21 21 3 21 3 8"/><rect x="1" y="3" width="22" height="5"/><line x1="10" y1="12" x2="14" y2="12"/>'),
  about:    navIco('<circle cx="12" cy="12" r="9"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88"/>'),
  buy:      navIco('<path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/>'),
  admin:    navIco('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>'),
  account:  navIco('<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>'),
};

const H = '/Hearthhold/';
const ITEMS = [
  { href: H,                   ru: 'ГЛАВНАЯ',    en: 'HOME',     ico: ICONS.home },
  { href: H + 'wiki/',         ru: 'ВИКИ',       en: 'WIKI',     ico: ICONS.wiki },
  { href: H + 'leaderboard/',  ru: 'РЕКОРДЫ',    en: 'RECORDS',  ico: ICONS.records },
  { href: H + 'download/',     ru: 'СКАЧАТЬ',    en: 'DOWNLOAD', ico: ICONS.download },
  { href: H + 'updates/',      ru: 'ОБНОВЛЕНИЯ', en: 'UPDATES',  ico: ICONS.updates },
  { href: H + 'music/',        ru: 'МУЗЫКА',     en: 'MUSIC',    ico: ICONS.music },
  { href: H + 'archive/',      ru: 'АРХИВ',      en: 'ARCHIVE',  ico: ICONS.archive },
  { href: H + 'about/',        ru: 'О ПРОЕКТЕ',  en: 'ABOUT',    ico: ICONS.about },
  { href: H + 'buy/',          ru: 'КУПИТЬ',     en: 'BUY',      ico: ICONS.buy },
  { href: H + 'admin/',        ru: 'АДМИНКА',    en: 'ADMIN',    ico: ICONS.admin, only: 'admin/index.html' },
  { href: H + 'account/',      ru: 'АККАУНТ',    en: 'ACCOUNT',  ico: ICONS.account },
];

const LANGSW = [
  '<span class="langsw">',
  '  <button type="button" data-lang="ru" aria-pressed="true">RU</button>',
  '  <button type="button" data-lang="en" aria-pressed="false">EN</button>',
  '</span>',
];

function isCurrent(it, rel) {
  const page = H + rel.replace(/index\.html$/, '');
  return page === it.href;
}

function navHtml(rel, indent) {
  const pad = ' '.repeat(indent);
  const rows = [];
  for (const it of ITEMS) {
    if (it.only && it.only !== rel) continue;
    const cur = isCurrent(it, rel) ? ' aria-current="page"' : '';
    rows.push(`${pad}<a href="${it.href}"${cur}>${it.ico}`
      + `<span data-l="ru">${it.ru}</span><span data-l="en">${it.en}</span></a>`);
  }
  LANGSW.forEach((line) => rows.push(pad + line));
  return rows.join('\n');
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
  const src = fs.readFileSync(file, 'utf8');
  const navRe = /(<nav class="main"[^>]*>)([\s\S]*?)(<\/nav>)/;
  const m = src.match(navRe);
  if (!m) { skipped++; continue; }

  const indent = (m[2].match(/\n(\s*)\S/) || [, '      '])[1].length;
  let next = src.replace(navRe, (_, open, __, close) =>
    open + '\n' + navHtml(rel, indent) + '\n' + ' '.repeat(Math.max(0, indent - 2)) + close);

  // Приводим ссылки на студию и документы к относительным путям от корня сайта.
  next = next
    .replace(/href="https:\/\/pixset-studio\.github\.io\/"/g, 'href="/"')
    .replace(/href="https:\/\/pixset-studio\.github\.io\/legal\//g, 'href="/legal/')
    .replace(/href="https:\/\/pixset-studio\.github\.io\/account\/"/g, 'href="/account/"')
    .replace(/href="https:\/\/pixset-studio\.github\.io\/store\/"/g, 'href="/store/"')
    .replace(/href="https:\/\/pixset-studio\.github\.io\/byte-blaster\/game\/"/g, 'href="/byte-blaster/game/"');

  if (next === src) continue;
  touched++;
  if (!CHECK) fs.writeFileSync(file, next, 'utf8');
  console.log((CHECK ? 'разошлось: ' : 'обновлено: ') + rel);
}
console.log(`\nстраниц Hearthhold обновлено: ${touched}; пропущено: ${skipped}`);
