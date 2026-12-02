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

const H = '/Hearthhold/';
const ITEMS = [
  { href: H,                   ru: 'ГЛАВНАЯ',    en: 'HOME' },
  { href: H + 'wiki/',         ru: 'ВИКИ',       en: 'WIKI' },
  { href: H + 'leaderboard/',  ru: 'РЕКОРДЫ',    en: 'RECORDS' },
  { href: H + 'download/',     ru: 'СКАЧАТЬ',    en: 'DOWNLOAD' },
  { href: H + 'updates/',      ru: 'ОБНОВЛЕНИЯ', en: 'UPDATES' },
  { href: H + 'music/',        ru: 'МУЗЫКА',     en: 'MUSIC' },
  { href: H + 'archive/',      ru: 'АРХИВ',      en: 'ARCHIVE' },
  { href: H + 'about/',        ru: 'О ПРОЕКТЕ',  en: 'ABOUT' },
  { href: H + 'buy/',          ru: 'КУПИТЬ',     en: 'BUY' },
  { href: H + 'admin/',        ru: 'АДМИНКА',    en: 'ADMIN', only: 'admin/index.html' },
  { href: H + 'account/',      ru: 'АККАУНТ',    en: 'ACCOUNT' },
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
    rows.push(`${pad}<a href="${it.href}"${cur}>`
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
