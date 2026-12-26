/* Pixset Studio — общий скрипт сайта: язык, выбор темы и мобильное меню.
 *
 * Тему и язык держим в localStorage и ставим атрибутами на <html>. Чтобы
 * страница не мигала чужим оформлением и чужим алфавитом до загрузки этого
 * файла, атрибуты выставляет крошечный инлайн-скрипт в <head> каждой
 * страницы; здесь — только переключатели.
 */
(function () {
  'use strict';

  var KEY = 'pixsetTheme';
  var OWN_KEY = 'pixsetOwnsBB';          // совместимость со старым кэшем
  var OWN_GAMES_KEY = 'pixsetOwnedGames'; // список открытых игр: { slugs: [...], at }
  var TABS_KEY = 'pixsetGameTabs';        // кэш вкладок игр в шапке
  var LOCK_SVG = '<svg class="theme-lock-ico" viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>';

  var THEMES = [
    { id: 'industrial', ru: 'Индустриальная', en: 'Industrial',
      hintRu: 'жёлтая лента, крупный шрифт', hintEn: 'hazard tape, big type' },
    { id: 'arcade', ru: 'Аркадная', en: 'Arcade',
      hintRu: 'пиксельный терминал', hintEn: 'pixel terminal' },
    { id: 'minimal', ru: 'Минимализм', en: 'Minimal',
      hintRu: 'чёрный лист и золотая линия', hintEn: 'black sheet, one gold line' },
    { id: 'byteblaster', ru: 'Byte Blaster', en: 'Byte Blaster',
      hintRu: 'неон игры — для владельцев', hintEn: 'the game’s neon — for owners',
      needs: 'byte-blaster', needsTitle: 'Byte Blaster', buy: '/byte-blaster/buy/' },
    { id: 'hearthhold', ru: 'Hearthhold', en: 'Hearthhold',
      hintRu: 'кованый сланец и золото — для владельцев', hintEn: 'forged slate & gold — for owners',
      needs: 'hearthhold', needsTitle: 'Hearthhold', buy: '/Hearthhold/buy/' },
  ];

  /* ── Язык сайта ─────────────────────────────────────────────────────────
     Оба языка лежат в самой разметке (data-l="ru" / data-l="en"), лишний
     прячет CSS по атрибуту на <html> — ровно как на сайте Byte Blaster.
     Выбор: сохранённый → язык браузера → русский. */
  var LANG_KEY = 'pixsetSiteLang';
  // Сайт игры живёт на том же домене и помнит язык в своём ключе. Пишем оба и
  // читаем оба, чтобы выбор не сбрасывался при переходе студия ↔ Byte Blaster.
  var LANG_KEY_BB = 'bbSiteLang';

  function detectLang() {
    try {
      var saved = localStorage.getItem(LANG_KEY) || localStorage.getItem(LANG_KEY_BB);
      if (saved === 'ru' || saved === 'en') return saved;
    } catch (e) {}
    var list = (navigator.languages && navigator.languages.length)
      ? navigator.languages : [navigator.language || 'en'];
    for (var i = 0; i < list.length; i++) {
      var l = String(list[i]).toLowerCase();
      if (/^(ru|uk|be|kk|ky|uz|tg|tk|az|hy|mo)\b/.test(l)) return 'ru';
      if (/^[a-z]{2}/.test(l)) return 'en';
    }
    return 'ru';
  }

  function lang() {
    var l = document.documentElement.getAttribute('data-site-lang');
    return l === 'en' ? 'en' : 'ru';
  }

  /** Короткий выбор строки по текущему языку — для текста, который рисует JS. */
  function L(ru, en) { return lang() === 'en' ? en : ru; }

  function applyLang(next, remember) {
    document.documentElement.setAttribute('data-site-lang', next);
    document.documentElement.setAttribute('lang', next);
    if (remember) {
      try {
        localStorage.setItem(LANG_KEY, next);
        localStorage.setItem(LANG_KEY_BB, next);
      } catch (e) {}
    }

    document.querySelectorAll('.langsw button').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.lang === next));
    });

    // Подсказки в полях и всплывающие title спрятать через CSS нельзя — они
    // ездят в data-атрибутах рядом с самим элементом.
    var pick = next === 'en' ? 'En' : 'Ru';
    document.querySelectorAll('[data-ph-ru]').forEach(function (el) {
      var v = el.dataset['ph' + pick];
      if (v != null) el.setAttribute('placeholder', v);
    });
    document.querySelectorAll('[data-tip-ru]').forEach(function (el) {
      var v = el.dataset['tip' + pick];
      if (v != null) el.setAttribute('title', v);
    });

    // Заголовок и описание живут вне <body>, спрятать их через CSS нельзя —
    // вторые варианты едут в data-атрибутах на <html>.
    var d = document.documentElement.dataset;
    var suffix = next === 'en' ? 'En' : 'Ru';
    if (d['title' + suffix]) document.title = d['title' + suffix];
    var meta = document.querySelector('meta[name="description"]');
    if (meta && d['desc' + suffix]) meta.setAttribute('content', d['desc' + suffix]);

    // Страницы, которые рисуют содержимое сами (магазин, аккаунт, профиль),
    // перерисовываются по этому событию — иначе половина текста осталась бы
    // на прежнем языке до перезагрузки.
    document.dispatchEvent(new CustomEvent('pixset:lang', { detail: next }));
  }

  /** Переключатель RU/EN. Ставится в шапку и в мобильное меню одним вызовом. */
  function buildLangSwitch(host, block) {
    if (!host) return;
    // Служебные страницы (админка) существуют только по-русски: кнопка там
    // означала бы перевод, которого нет.
    if (document.documentElement.hasAttribute('data-no-langsw')) return;
    var box = document.createElement('span');
    box.className = 'langsw' + (block ? ' wide' : '');
    ['ru', 'en'].forEach(function (id) {
      var b = document.createElement('button');
      b.type = 'button';
      b.dataset.lang = id;
      b.textContent = id.toUpperCase();
      b.setAttribute('aria-pressed', String(id === lang()));
      box.appendChild(b);
    });
    host.appendChild(box);
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('.langsw button') : null;
    if (!b || b.getAttribute('aria-pressed') === 'true') return;
    // Гасим страницу на мгновение: без этого текст «прыгает» с одного алфавита
    // на другой прямо под курсором.
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { applyLang(b.dataset.lang, true); return; }
    document.body.classList.remove('langswap');
    void document.body.offsetWidth;
    document.body.classList.add('langswap');
    setTimeout(function () { applyLang(b.dataset.lang, true); }, 130);
    setTimeout(function () { document.body.classList.remove('langswap'); }, 380);
  });

  // Выбор языка в одной вкладке догоняет остальные открытые.
  window.addEventListener('storage', function (e) {
    if (e.key !== LANG_KEY || (e.newValue !== 'ru' && e.newValue !== 'en')) return;
    applyLang(e.newValue, false);
  });

  /* ── Кто открыл темы игр ────────────────────────────────────────────────
     Ответ сервера кэшируется, потому что тема ставится ДО первой отрисовки:
     ждать сетевого запроса нельзя, иначе страница мигнёт чужим оформлением.
     Кэш живёт сутки и обновляется в фоне при каждой загрузке страницы.

     Это подарок, а не платный контент: тему можно «включить» правкой
     localStorage, и это осознанно — за ней не стоит ничего, кроме внешнего
     вида. Проверка нужна, чтобы не предлагать её тем, у кого игры нет. */
  var DEFAULT_API = 'https://zyjhvuhovimorpokiwty.supabase.co';
  var PUBKEY = 'sb_publishable_1bj04J3qsO1EqsKPQeSbmg_cBDEtreK';
  var OWN_TTL = 24 * 60 * 60 * 1000;

  function resolveApiBase() {
    var cand = '';
    try { if (window.PIXSET_SUPABASE_URL) cand = String(window.PIXSET_SUPABASE_URL); } catch (e) {}
    if (!cand) {
      try { cand = localStorage.getItem('pixsetSupabaseProxy') || ''; } catch (e) {}
    }
    cand = String(cand || '').trim().replace(/\/+$/, '');
    if (cand && (/^https:\/\//i.test(cand) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(cand))) {
      return cand;
    }
    return DEFAULT_API;
  }

  function sbFetch(path, init, timeoutMs) {
    var ctrl = typeof AbortController === 'function' ? new AbortController() : null;
    var tm = ctrl ? setTimeout(function () { try { ctrl.abort(); } catch (e) {} }, timeoutMs || 7000) : null;
    var opts = init ? Object.assign({}, init) : {};
    if (ctrl) opts.signal = ctrl.signal;
    return fetch(resolveApiBase() + path, opts).finally(function () {
      if (tm) clearTimeout(tm);
    });
  }

  function ownedSlugsCached() {
    var slugs = [];
    try {
      var v = JSON.parse(localStorage.getItem(OWN_GAMES_KEY) || 'null');
      if (v && Array.isArray(v.slugs)) {
        v.slugs.forEach(function (s) {
          if (typeof s === 'string' && slugs.indexOf(s) === -1) slugs.push(s);
        });
      }
    } catch (e) {}
    try {
      var legacy = JSON.parse(localStorage.getItem(OWN_KEY) || 'null');
      if (legacy && legacy.own === true && slugs.indexOf('byte-blaster') === -1) {
        slugs.push('byte-blaster');
      }
    } catch (e) {}
    return slugs;
  }

  function ownsGame(slug) {
    if (!slug) return true;
    return ownedSlugsCached().indexOf(slug) !== -1;
  }

  function ownsCached() { return ownsGame('byte-blaster'); }

  function rememberOwnedSlugs(slugs) {
    var clean = [];
    (slugs || []).forEach(function (s) {
      if (typeof s === 'string' && s && clean.indexOf(s) === -1) clean.push(s);
    });
    var now = Date.now();
    try {
      localStorage.setItem(OWN_GAMES_KEY, JSON.stringify({ slugs: clean, at: now }));
      localStorage.setItem(OWN_KEY, JSON.stringify({ own: clean.indexOf('byte-blaster') !== -1, at: now }));
    } catch (e) {}
  }

  function ownsFresh() {
    try {
      var v = JSON.parse(localStorage.getItem(OWN_GAMES_KEY) || 'null');
      if (v && Array.isArray(v.slugs)) return (Date.now() - (v.at || 0)) < OWN_TTL;
      var legacy = JSON.parse(localStorage.getItem(OWN_KEY) || 'null');
      return !!legacy && (Date.now() - (legacy.at || 0)) < OWN_TTL;
    } catch (e) { return false; }
  }

  /** Токен доступа лежит там же, где его держит supabase-js на страницах аккаунта. */
  function accessToken() {
    try {
      var raw = localStorage.getItem('sb-zyjhvuhovimorpokiwty-auth-token');
      if (!raw) return null;
      if (raw.indexOf('base64-') === 0) raw = decodeURIComponent(escape(atob(raw.slice(7))));
      var s = JSON.parse(raw);
      if (s && s.expires_at && s.expires_at * 1000 < Date.now()) return null;
      return (s && s.access_token) || null;
    } catch (e) { return null; }
  }

  /** Есть ли вообще сохранённая сессия — независимо от того, свежий ли токен.
   *  Ключевое отличие от accessToken(): тот возвращает null и у просроченного
   *  токена, а сессия при этом никуда не делась — её обновит supabase-js. */
  function hasStoredSession() {
    try {
      var raw = localStorage.getItem('sb-zyjhvuhovimorpokiwty-auth-token');
      if (!raw) return false;
      if (raw.indexOf('base64-') === 0) raw = decodeURIComponent(escape(atob(raw.slice(7))));
      var s = JSON.parse(raw);
      return !!(s && s.refresh_token);
    } catch (e) { return false; }
  }

  /** Спрашивает сервер и обновляет кэш. Молча ничего не делает без входа. */
  function refreshOwnership(done, _retried) {
    var token = accessToken();
    if (!token) {
      // Просроченный токен — НЕ то же самое, что «лицензии нет».
      //
      // Токен Supabase живёт около часа. После перезагрузки компьютера он в
      // хранилище всегда просроченный: свежий появится, только когда
      // supabase-js на странице обновит сессию — а он модуль и стартует позже
      // нас. Поэтому: сессии нет вовсе — честный пустой список; сессия есть,
      // но токен ещё не обновлён — ждём и спрашиваем ещё раз, кэш не трогаем.
      if (hasStoredSession()) {
        if (!_retried) { setTimeout(function () { refreshOwnership(done, true); }, 2500); return; }
        if (done) done(ownedSlugsCached());
        return;
      }
      rememberOwnedSlugs([]); if (done) done([]); return;
    }
    sbFetch('/rest/v1/my_entitlements?select=game_slug', {
      headers: { apikey: PUBKEY, Authorization: 'Bearer ' + token },
    }, 7000)
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (rows) {
        if (!rows) return;                      // сервер отказал — кэш не трогаем
        var slugs = rows.map(function (e) { return e.game_slug; }).filter(Boolean);
        rememberOwnedSlugs(slugs);
        if (done) done(slugs);
      })
      .catch(function () { /* нет сети — остаёмся на прошлом ответе */ });
  }

  function unlocked(theme) { return !theme.needs || ownsGame(theme.needs); }
  function byId(id) { return THEMES.filter(function (x) { return x.id === id; })[0] || null; }

  /** Тема существует и открыта этому игроку. */
  function isOpen(id) {
    var t = byId(id);
    return !!t && unlocked(t);
  }

  function current() {
    var t = document.documentElement.getAttribute('data-theme');
    var found = byId(t);
    return (found && unlocked(found)) ? t : 'industrial';
  }

  /**
   * `persist === false` — только переключить оформление, не трогая выбор
   * игрока. Так откатывается тема игры, когда права не подтвердились: если
   * дело было в истёкшей сессии или в отсутствии сети, выбор вернётся сам,
   * как только лицензия снова подтвердится.
   *
   * Возвращает false, если тема закрыта или её вовсе нет.
   */
  function apply(id, persist) {
    // Проверка стоит здесь, а не только в меню шапки: закрытую тему не должен
    // включать НИКАКОЙ экран.
    if (!isOpen(id)) return false;
    document.documentElement.setAttribute('data-theme', id);
    if (persist !== false) { try { localStorage.setItem(KEY, id); } catch (e) {} }
    // Другие вкладки того же сайта подхватят выбор через событие storage.
    document.querySelectorAll('[data-theme-option]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.themeOption === id));
    });
    var label = document.querySelector('[data-theme-label]');
    if (label) {
      var t = byId(id);
      label.textContent = t ? themeName(t) : id;
    }
    try {
      document.dispatchEvent(new CustomEvent('pixset:theme', { detail: id }));
    } catch (e) { /* очень старый браузер — обойдётся без обновления списка */ }
    return true;
  }

  function themeName(t) { return L(t.ru, t.en); }
  function themeHint(t) { return L(t.hintRu, t.hintEn); }
  function themeLockHint(t) {
    var game = t.needsTitle || themeName(t);
    return L('нужна лицензия ' + game, 'requires a ' + game + ' licence');
  }

  /** Кнопка выбора темы. Ставится в шапку любой страницы одним вызовом. */
  function buildPicker(host) {
    if (!host) return;

    var box = document.createElement('div');
    box.className = 'theme-pick';

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.setAttribute('aria-haspopup', 'true');
    btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML = '<span data-l="ru">Тема</span><span data-l="en">Theme</span>';

    var menu = document.createElement('div');
    menu.className = 'theme-menu';
    menu.setAttribute('role', 'menu');

    THEMES.forEach(function (t) {
      var item = document.createElement('button');
      item.type = 'button';
      item.dataset.themeOption = t.id;
      menu.appendChild(item);

      // Закрытая тема остаётся в списке: так видно, что она есть, и понятно,
      // как её открыть. Клик ведёт на страницу игры, а не молча ничего.
      function paint() {
        var open = unlocked(t);
        if (open) { delete item.dataset.locked; } else { item.dataset.locked = '1'; }
        item.setAttribute('aria-pressed', String(open && t.id === current()));
        item.innerHTML = (open ? '' : LOCK_SVG) + themeName(t) + '<small>' +
          (open ? themeHint(t) : themeLockHint(t)) +
          '</small>';
      }
      paint();
      // Меню собрано один раз, а язык меняется без перезагрузки — перерисуем.
      document.addEventListener('pixset:lang', paint);
      item.onclick = function () {
        if (!unlocked(t)) { location.href = t.buy || '/store'; return; }
        apply(t.id); close();
      };
      // Ответ сервера приходит позже отрисовки меню — перекрашиваем пункт.
      item._repaint = paint;
    });

    function open() { menu.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); }
    function close() { menu.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }

    btn.onclick = function (e) {
      e.stopPropagation();
      menu.classList.contains('open') ? close() : open();
    };
    document.addEventListener('click', close);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    menu.addEventListener('click', function (e) { e.stopPropagation(); });

    box.appendChild(btn);
    box.appendChild(menu);
    host.appendChild(box);
  }

  /* ── Вкладки игр в шапке (управляются из админки через game_tabs) ────────
     По умолчанию на страницах уже есть статичные вкладки Byte Blaster и
     Hearthhold. Если в базе настроена таблица game_tabs (миграция 0035),
     шапка и мобильное меню синхронизируются с ней без пересборки HTML. */
  function safeTabHref(href) {
    var s = String(href || '').trim();
    if (/^\/[^/]/.test(s) || s === '/' || /^https:\/\//i.test(s)) return s;
    return null;
  }

  function samePath(href) {
    try {
      var u = new URL(href, location.origin);
      if (u.origin !== location.origin) return false;
      var a = u.pathname.replace(/\/+$/, '') || '/';
      var b = location.pathname.replace(/\/+$/, '') || '/';
      return a === b;
    } catch (e) { return false; }
  }

  function applyGameTabs(tabs) {
    if (!Array.isArray(tabs)) return;
    var visible = tabs.filter(function (t) {
      return t && t.visible !== false && t.label && safeTabHref(t.href);
    }).sort(function (a, b) {
      return (Number(a.sort_order) || 0) - (Number(b.sort_order) || 0);
    });

    function syncContainer(rootEl, closeMobileNav) {
      if (!rootEl) return;
      var dropdownHost = rootEl.querySelector('[data-game-tabs-host]');
      var menuWrapper = rootEl.querySelector('[data-games-menu], [data-games-menu-mobile]');
      if (dropdownHost) {
        dropdownHost.querySelectorAll('a[data-game-tab]').forEach(function (el) { el.remove(); });
        if (menuWrapper) menuWrapper.hidden = visible.length === 0;
        visible.forEach(function (t) {
          var href = safeTabHref(t.href);
          if (!href) return;
          var a = document.createElement('a');
          a.href = href;
          a.textContent = t.label;
          a.dataset.gameTab = t.id || t.game_slug || t.label;
          if (samePath(href)) a.setAttribute('aria-current', 'page');
          if (closeMobileNav) {
            a.addEventListener('click', function () {
              var mob = document.getElementById('mobileNav');
              if (mob) mob.classList.remove('open');
            });
          }
          dropdownHost.appendChild(a);
        });
        return;
      }

      // Совместимость со страницами без выпадающего списка игр
      var anchor = rootEl.querySelector('a[href="/players/"]') || rootEl.querySelector('a[href="/store"]');
      rootEl.querySelectorAll('a[data-game-tab]').forEach(function (el) { el.remove(); });
      visible.forEach(function (t) {
        var href = safeTabHref(t.href);
        if (!href) return;
        var a = document.createElement('a');
        a.href = href;
        a.textContent = t.label;
        a.dataset.gameTab = t.id || t.game_slug || t.label;
        if (samePath(href)) a.setAttribute('aria-current', 'page');
        if (closeMobileNav) {
          a.addEventListener('click', function () { rootEl.classList.remove('open'); });
        }
        if (anchor && anchor.parentNode === rootEl) {
          rootEl.insertBefore(a, anchor);
        } else {
          rootEl.appendChild(a);
        }
      });
    }

    syncContainer(document.querySelector('nav.main'), false);
    syncContainer(document.getElementById('mobileNav'), true);
  }

  function bindGamesMenus() {
    var desktopMenu = document.querySelector('nav.main [data-games-menu]');
    if (desktopMenu) {
      var trigger = desktopMenu.querySelector('.nav-trigger');
      function closeDesktop() {
        desktopMenu.classList.remove('open');
        if (trigger) trigger.setAttribute('aria-expanded', 'false');
      }
      if (trigger) {
        trigger.addEventListener('click', function (e) {
          e.stopPropagation();
          var opening = !desktopMenu.classList.contains('open');
          desktopMenu.classList.toggle('open', opening);
          trigger.setAttribute('aria-expanded', String(opening));
        });
      }
      document.addEventListener('click', function (e) {
        if (!desktopMenu.contains(e.target)) closeDesktop();
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') closeDesktop();
      });
    }

    var mobileGroup = document.querySelector('#mobileNav [data-games-menu-mobile]');
    if (mobileGroup) {
      var mobBtn = mobileGroup.querySelector('.mob-group-btn');
      var mobSub = mobileGroup.querySelector('.mob-sub');
      if (mobBtn && mobSub) {
        mobBtn.addEventListener('click', function () {
          var opening = mobSub.hidden;
          mobSub.hidden = !opening;
          mobileGroup.classList.toggle('open', opening);
          mobBtn.setAttribute('aria-expanded', String(opening));
        });
      }
    }
  }

  function readCachedGameTabs() {
    try {
      var v = JSON.parse(localStorage.getItem(TABS_KEY) || 'null');
      if (v && Array.isArray(v.tabs) && (Date.now() - (v.at || 0)) < OWN_TTL) return v.tabs;
    } catch (e) {}
    return null;
  }

  function saveCachedGameTabs(tabs) {
    try { localStorage.setItem(TABS_KEY, JSON.stringify({ tabs: tabs, at: Date.now() })); } catch (e) {}
  }

  function refreshGameTabs(done) {
    try {
      if (sessionStorage.getItem('pixsetGameTabsMissing') === '1') return;
    } catch (e) {}
    sbFetch('/rest/v1/game_tabs?select=id,label,href,game_slug,icon_url,visible,sort_order&visible=eq.true&order=sort_order.asc,created_at.asc', {
      headers: { apikey: PUBKEY },
    }, 7000)
      .then(function (r) {
        if (r.status === 404) {
          try { sessionStorage.setItem('pixsetGameTabsMissing', '1'); } catch (e) {}
          return null;
        }
        return r.ok ? r.json() : null;
      })
      .then(function (rows) {
        if (!Array.isArray(rows)) return;
        saveCachedGameTabs(rows);
        applyGameTabs(rows);
        if (done) done(rows);
      })
      .catch(function () { /* таблица ещё не создана или нет сети — оставляем статичные вкладки */ });
  }

  // Выбор темы в одной вкладке должен догонять остальные открытые.
  window.addEventListener('storage', function (e) {
    if (e.key === KEY && e.newValue) {
      var t = byId(e.newValue);
      if (t && unlocked(t)) apply(e.newValue, false);
    } else if (e.key === TABS_KEY && e.newValue) {
      try {
        var parsed = JSON.parse(e.newValue);
        if (parsed && Array.isArray(parsed.tabs)) applyGameTabs(parsed.tabs);
      } catch (err) {}
    }
  });

  /** Перерисовать пункты меню тем (после ответа сервера о лицензии). */
  function repaintPicker() {
    document.querySelectorAll('[data-theme-option]').forEach(function (b) {
      if (typeof b._repaint === 'function') b._repaint();
    });
  }

  function verifyActiveTheme() {
    var active = byId(document.documentElement.getAttribute('data-theme'));
    if (active && active.needs && !unlocked(active)) {
      apply('industrial', false);
    }
  }

  function init() {
    // Язык сначала: меню тем строится уже на нужном языке.
    applyLang(document.documentElement.getAttribute('data-site-lang') || detectLang(), false);

    // Если в кэше уже есть вкладки из базы, обновим шапку до добавления переключателей.
    var cachedTabs = readCachedGameTabs();
    if (cachedTabs) applyGameTabs(cachedTabs);

    buildLangSwitch(document.querySelector('nav.main'));
    buildLangSwitch(document.getElementById('mobileNav'), true);
    buildPicker(document.querySelector('nav.main'));

    // В фоне подтягиваем актуальные вкладки игр из базы (если таблица game_tabs создана).
    refreshGameTabs();

    // Тему игры мог выставить кэш, устаревший после окончания сессии или
    // возврата покупки — сверяемся с сервером и, если права пропали, честно
    // возвращаем оформление по умолчанию.
    var activeTheme = byId(document.documentElement.getAttribute('data-theme'));
    var isLicensed = !!(activeTheme && activeTheme.needs);
    if (isLicensed && !unlocked(activeTheme) && !hasStoredSession()) apply('industrial', false);
    if (!ownsFresh() || isLicensed) {
      refreshOwnership(function () {
        repaintPicker();
        verifyActiveTheme();
      });
    }

    var gamesMenu = document.querySelector('[data-games-menu]');
    if (gamesMenu) {
      var dropBtn = gamesMenu.querySelector('button.nav-drop');
      var closeGames = function () {
        gamesMenu.classList.remove('open');
        if (dropBtn) dropBtn.setAttribute('aria-expanded', 'false');
      };
      if (dropBtn) {
        dropBtn.addEventListener('click', function (e) {
          e.stopPropagation();
          var opening = !gamesMenu.classList.contains('open');
          gamesMenu.classList.toggle('open', opening);
          dropBtn.setAttribute('aria-expanded', String(opening));
        });
      }
      gamesMenu.addEventListener('click', function (e) { e.stopPropagation(); });
      document.addEventListener('click', closeGames);
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeGames(); });
    }

    var burger = document.getElementById('burger');
    var mobile = document.getElementById('mobileNav');
    if (burger && mobile) {
      burger.onclick = function () { mobile.classList.toggle('open'); };
      mobile.querySelectorAll('a').forEach(function (a) {
        a.addEventListener('click', function () { mobile.classList.remove('open'); });
      });
      var mGames = mobile.querySelector('[data-mobile-games]');
      var mBtn = mGames ? mGames.querySelector('.m-sub-btn') : null;
      if (mGames && mBtn) {
        mBtn.addEventListener('click', function () {
          var opening = !mGames.classList.contains('open');
          mGames.classList.toggle('open', opening);
          mBtn.setAttribute('aria-expanded', String(opening));
        });
      }
    }

    bindGamesMenus();

    // Вошедшего игрока в шапке представляет его аватар, ник и бейджи — этим
    // занимается assets/pixset-me.js: кнопка одинаковая на обоих сайтах, и
    // держать её в двух местах незачем.
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else { init(); }

  /* Язык наружу: страницы, которые строят содержимое из JS, берут строки
     через PixsetLang.L('по-русски', 'in English') и перерисовываются по
     событию pixset:lang. */
  window.PixsetLang = {
    now: lang, L: L, apply: function (id) { applyLang(id === 'en' ? 'en' : 'ru', true); },
  };

  // refreshOwnership открыт наружу: страница аккаунта зовёт его сразу после
  // входа и выхода, чтобы темы игр появлялись и пропадали без перезагрузки.
  window.PixsetTheme = {
    apply: apply, current: current, themes: THEMES,
    isOpen: isOpen,
    owns: ownsGame,
    ownsBB: ownsCached,
    ownedSlugs: ownedSlugsCached,
    refreshOwnership: function (cb) {
      refreshOwnership(function (slugs) {
        repaintPicker();
        verifyActiveTheme();
        if (cb) cb(ownsCached(), slugs);
      });
    },
  };

  window.PixsetNav = {
    refreshGameTabs: refreshGameTabs,
    applyGameTabs: function (tabs) {
      if (Array.isArray(tabs)) {
        try { sessionStorage.removeItem('pixsetGameTabsMissing'); } catch (e) {}
        saveCachedGameTabs(tabs);
        applyGameTabs(tabs);
      }
    },
  };
})();

/* ── Полоса распродажи ──────────────────────────────────────────────────────
   Подключается здесь, а не тегом на каждой странице: studio.js уже есть на
   всех страницах сайта, и новая страница получает полосу сама. Исключения —
   там, где она мешает: админка, «Спасибо за покупку» (человек только что
   заплатил), страница бана и юридические тексты. Если распродаж нет или файл
   не загрузился — сайт работает как раньше. */
(function () {
  if (/^\/(admin|thank-you|banned|legal)(\/|$)/.test(location.pathname)) return;
  import('/assets/pixset-sale-banner.js').catch(function () {});
})();
