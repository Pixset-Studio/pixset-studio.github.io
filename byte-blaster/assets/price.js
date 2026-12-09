/* Живая цена Byte Blaster в кнопках «купить».
 *
 * Цену держит каталог Pixset Studio, а не вёрстка сайта: поменял в базе —
 * поменялось везде. Валюта берётся по региону (рубли только для России),
 * а окончательную цену игрок всё равно видит в магазине по валюте аккаунта.
 *
 * Если запрос не прошёл, в кнопке остаётся написанный в HTML текст — страница
 * от этого не ломается.
 */
(function () {
  'use strict';

  var API = 'https://zyjhvuhovimorpokiwty.supabase.co';
  var KEY = 'sb_publishable_1bj04J3qsO1EqsKPQeSbmg_cBDEtreK';

  function isRussia() {
    try {
      var tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
      return /^(Europe\/(Moscow|Kaliningrad|Samara|Volgograd|Kirov|Saratov|Astrakhan|Ulyanovsk)|Asia\/(Yekaterinburg|Omsk|Novosibirsk|Krasnoyarsk|Irkutsk|Yakutsk|Vladivostok|Magadan|Kamchatka|Barnaul|Tomsk|Novokuznetsk|Chita|Khandyga|Sakhalin|Srednekolymsk|Ust-Nera|Anadyr))$/.test(tz);
    } catch (e) { return false; }
  }

  /* Способы получить игру включаются в админке. Кнопку «Играть» надо гасить на
     всех страницах, а не только на «Скачать»: иначе с главной по-прежнему
     попадаешь в закрытую версию. */
  fetch(API + '/rest/v1/app_settings?select=key,value', { headers: { apikey: KEY } })
    .then(function (r) { return r.ok ? r.json() : []; })
    .then(function (rows) {
      var map = {};
      rows.forEach(function (r) { map[r.key] = r.value; });

      if (map.channel_web === false) disable('a[href*="/game/"]', 'ВЕБ-ВЕРСИЯ ВРЕМЕННО НЕДОСТУПНА', 'BROWSER VERSION TEMPORARILY UNAVAILABLE');
      if (map.channel_rustore === false) disable('a[href*="rustore.ru"]', 'RuStore ВРЕМЕННО НЕДОСТУПЕН', 'RuStore TEMPORARILY UNAVAILABLE');
    })
    .catch(function () { /* не ответили — оставляем как есть */ });

  function disable(selector, ru, en) {
    document.querySelectorAll(selector).forEach(function (a) {
      var span = document.createElement('span');
      // Классы исходной кнопки сохраняем: без них терялся, например, ghost, и
      // компактная ссылка в ряду превращалась в кнопку во всю ширину блока.
      span.className = a.className + ' disabled';
      span.setAttribute('aria-disabled', 'true');
      span.innerHTML = '<span data-l="ru">' + ru + '</span><span data-l="en">' + en + '</span>';
      a.replaceWith(span);
    });
  }

  /* ── Игру уже купили ────────────────────────────────────────────────────
     Владельцу лицензии предлагать покупку незачем: вместо ценников и кнопок
     «купить» он видит переход к скачиванию, а пункт «Купить» в меню исчезает.
     Токен лежит там же, где его держит supabase-js на страницах аккаунта. */
  function accessToken() {
    try {
      var raw = localStorage.getItem('sb-zyjhvuhovimorpokiwty-auth-token');
      if (!raw) return null;
      var s = JSON.parse(raw);
      return (s && s.access_token) || null;
    } catch (e) { return null; }
  }

  var token = accessToken();
  if (token) {
    fetch(API + '/rest/v1/my_entitlements?select=game_slug', {
      headers: { apikey: KEY, Authorization: 'Bearer ' + token },
    })
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(function (rows) {
        var owns = rows.some(function (e) { return e.game_slug === 'byte-blaster'; });
        if (owns) hideBuying();
      })
      .catch(function () { /* не ответили — оставляем страницу как есть */ });
  }

  function hideBuying() {
    document.querySelectorAll('a[href*="/byte-blaster/buy/"]').forEach(function (a) {
      var inNav = !!a.closest('nav, header, footer');
      if (inNav) { a.remove(); return; }

      // Кнопка на карточке: ведём туда, где игру можно забрать.
      a.href = '/byte-blaster/download/';
      var dlIco = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-2px;margin-right:6px"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>';
      a.innerHTML = '<span data-l="ru">' + dlIco + 'СКАЧАТЬ ИГРУ</span>'
                  + '<span data-l="en">' + dlIco + 'DOWNLOAD THE GAME</span>';
    });

    // Карточка с демоверсией владельцу не нужна вовсе.
    var demo = document.querySelector('.dl .card a[href*="/byte-blaster/download/"]');
    var card = demo && demo.closest('.card');
    if (card && /демо|demo/i.test(card.textContent)) card.remove();
  }

  var slots = document.querySelectorAll('.bbPrice');
  if (!slots.length) return;

  /* Распродажа. Цену со скидкой считает база (active_sales) — здесь её только
     показывают. Не ответила — остаётся обычная цена. */
  var salesReq = fetch(API + '/rest/v1/rpc/active_sales', {
    method: 'POST',
    headers: { apikey: KEY, 'Content-Type': 'application/json' },
    body: '{}',
  })
    .then(function (r) { return r.ok ? r.json() : []; })
    .catch(function () { return []; });

  function saleFor(sales, cur) {
    for (var i = 0; i < sales.length; i++) {
      if (sales[i].game_slug === 'byte-blaster' && sales[i].currency === cur) return sales[i];
    }
    return null;
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function until(iso, lang) {
    try {
      var dt = new Date(iso);
      if (isNaN(dt.getTime())) return String(iso).slice(0, 10);
      if (lang === 'en') {
        return new Intl.DateTimeFormat('en-US', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(dt);
      }
      var formatted = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(dt);
      return formatted.replace(/\s*г\.?$/, '') + ' года';
    } catch (e) { return String(iso).slice(0, 10); }
  }

  function offText(sale) {
    return '\u2212' + Math.max(1, Math.round((1 - sale.price_sale / sale.price_full) * 100)) + '%';
  }

  var TAG_ICO = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-2px;margin-right:4px"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>';
  var FALLBACK_TITLES = { 'byte-blaster': 'Byte Blaster', 'hearthhold': 'Hearthhold' };

  function saleGamesNames(sale, sales, titlesMap) {
    var seen = {}, list = [];
    for (var i = 0; i < sales.length; i++) {
      var item = sales[i];
      if (item.sale_id !== sale.sale_id || item.currency !== sale.currency) continue;
      if (!seen[item.game_slug]) {
        seen[item.game_slug] = true;
        list.push(titlesMap[item.game_slug] || FALLBACK_TITLES[item.game_slug] || item.game_slug);
      }
    }
    return list;
  }

  Promise.all([
    fetch(API + '/rest/v1/games?select=slug,title,price_rub,price_usd', {
      headers: { apikey: KEY },
    }).then(function (r) { return r.ok ? r.json() : null; }),
    salesReq,
  ])
    .then(function (res) {
      var rows = res[0], sales = res[1] || [];
      if (!rows || !rows.length) return;
      var titlesMap = {};
      var g = null;
      for (var i = 0; i < rows.length; i++) {
        titlesMap[rows[i].slug] = rows[i].title;
        if (rows[i].slug === 'byte-blaster') g = rows[i];
      }
      if (!g) return;
      var text, sale;
      if (isRussia() && g.price_rub != null) {
        sale = saleFor(sales, 'RUB');
        if (sale) {
          var rub = function (c) { return (c / 100).toLocaleString('ru-RU') + ' \u20BD'; };
          var namesRu = saleGamesNames(sale, sales, titlesMap);
          var namesPartRu = namesRu.length > 1 ? ' \u00B7 ' + esc(namesRu.join(', ')) : '';
          showHtml('<s style="opacity:.6">' + esc(rub(sale.price_full)) + '</s> ' + esc(rub(sale.price_sale))
            + ' \u00B7 ' + TAG_ICO + esc(offText(sale)) + namesPartRu + ' до ' + esc(until(sale.ends_at, 'ru')));
          return;
        }
        text = (g.price_rub / 100).toLocaleString('ru-RU') + ' \u20BD \u00B7 навсегда, на все устройства';
        show(text);
      } else if (g.price_usd != null) {
        sale = saleFor(sales, 'USD');
        if (sale) {
          var usd = function (c) { return '$' + (c / 100).toFixed(2); };
          var namesEn = saleGamesNames(sale, sales, titlesMap);
          var namesPartEn = namesEn.length > 1 ? ' \u00B7 ' + esc(namesEn.join(', ')) : '';
          showHtml('<s style="opacity:.6">' + esc(usd(sale.price_full)) + '</s> ' + esc(usd(sale.price_sale))
            + ' \u00B7 ' + TAG_ICO + 'SALE ' + esc(offText(sale)) + namesPartEn + ' until ' + esc(until(sale.ends_at, 'en')));
          return;
        }
        text = '$' + (g.price_usd / 100).toFixed(2) + ' \u00B7 forever, on every device';
        var rates = window.PixsetRates;
        if (!rates) { show(text); return; }
        var country = rates.guessCountry();
        rates.prime().then(function () {
          var local = rates.hint(g.price_usd, country,
            document.documentElement.getAttribute('data-site-lang') || 'ru');
          show(local ? '$' + (g.price_usd / 100).toFixed(2) + ' (' + local + ')'
                     + ' \u00B7 forever, on every device' : text);
        });
      }

      function show(value) {
        for (var i = 0; i < slots.length; i++) slots[i].textContent = value;
      }
      function showHtml(html) {
        for (var i = 0; i < slots.length; i++) slots[i].innerHTML = html;
      }
    })
    .catch(function () { /* оставляем текст из разметки */ });
})();
