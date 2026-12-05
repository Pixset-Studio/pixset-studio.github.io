/* HEARTHHOLD — Единый скрипт сайта игры (Pixset Studio).
   Язык (RU/EN), заголовок/описание документа, плавная перерисовка,
   появления блоков [data-rv], счётчики .stat, прогресс-бар чтения,
   кнопка «Наверх», экран запуска игры (#launchFx), живой поиск по вики (#tocFind),
   озвучивание плейлиста и синхронизация кнопки аккаунта в шапке. */
(function () {
  'use strict';

  var STORAGE_LANG_A = 'pixsetSiteLang';
  var STORAGE_LANG_B = 'hhSiteLang';

  function detectLang() {
    var saved = null;
    try {
      saved = localStorage.getItem(STORAGE_LANG_A) || localStorage.getItem(STORAGE_LANG_B);
    } catch (e) {}
    if (saved === 'ru' || saved === 'en') return saved;
    var nav = (navigator.languages && navigator.languages[0]) || navigator.language || 'ru';
    return /^(ru|uk|be|kk|ky|uz|tg|tk|az|hy)/i.test(nav) ? 'ru' : 'en';
  }

  var curLang = detectLang();

  function applyLang(lang, silent) {
    curLang = lang === 'en' ? 'en' : 'ru';
    var root = document.documentElement;
    if (!silent && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.body.classList.remove('langswap');
      void document.body.offsetWidth;
      document.body.classList.add('langswap');
    }
    root.setAttribute('data-site-lang', curLang);
    root.setAttribute('lang', curLang);

    var title = root.getAttribute('data-title-' + curLang);
    if (title) document.title = title;
    var desc = root.getAttribute('data-desc-' + curLang);
    var metaDesc = document.querySelector('meta[name="description"]');
    if (desc && metaDesc) metaDesc.setAttribute('content', desc);

    var find = document.getElementById('tocFind');
    if (find) {
      find.placeholder = curLang === 'en' ? 'Search sections…' : 'Поиск по разделам…';
      find.setAttribute('aria-label', curLang === 'en' ? 'Search sections' : 'Поиск по разделам');
    }

    var btns = document.querySelectorAll('.langsw button');
    for (var i = 0; i < btns.length; i++) {
      btns[i].setAttribute('aria-pressed', btns[i].getAttribute('data-lang') === curLang ? 'true' : 'false');
    }

    try {
      localStorage.setItem(STORAGE_LANG_A, curLang);
      localStorage.setItem(STORAGE_LANG_B, curLang);
    } catch (e) {}

    window.dispatchEvent(new CustomEvent('hearthhold:lang', { detail: { lang: curLang } }));
  }

  applyLang(curLang, true);

  document.querySelectorAll('.langsw button').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var target = btn.getAttribute('data-lang');
      if (target && target !== curLang) applyLang(target, false);
    });
  });

  /* ── Единая кнопка аккаунта в шапке (pixset-me) ──────────────────────── */
  function paintHeaderAccount() {
    var API = 'https://zyjhvuhovimorpokiwty.supabase.co';
    var PUBKEY = 'sb_publishable_1bj04J3qsO1EqsKPQeSbmg_cBDEtreK';
    var SESSION_KEY = 'sb-zyjhvuhovimorpokiwty-auth-token';
    var CACHE_KEY = 'pixsetMe';
    var TTL = 6 * 60 * 60 * 1000;
    var IMG_RE = /^data:image\/(png|jpeg|webp);base64,/;

    function esc(s) {
      return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
      });
    }

    function readSession() {
      var keys = [SESSION_KEY, 'pixset.session'];
      for (var i = 0; i < keys.length; i++) {
        try {
          var raw = localStorage.getItem(keys[i]);
          if (!raw) continue;
          if (raw.indexOf('base64-') === 0) raw = decodeURIComponent(escape(atob(raw.slice(7))));
          var s = JSON.parse(raw);
          if (s && s.expires_at && s.expires_at * 1000 < Date.now()) continue;
          if (!s || !s.access_token) continue;
          var uid = s.user && s.user.id;
          var metaNick = s.user && s.user.user_metadata && s.user.user_metadata.nickname;
          if (!uid) {
            var parts = String(s.access_token).split('.');
            if (parts.length >= 2) {
              var b64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
              while (b64.length % 4) b64 += '=';
              var claims = JSON.parse(decodeURIComponent(escape(atob(b64))));
              uid = claims && claims.sub;
              metaNick = metaNick || (claims && claims.user_metadata && claims.user_metadata.nickname);
            }
          }
          if (!uid) continue;
          return {
            id: uid,
            nick: metaNick || s.nickname || ''
          };
        } catch (e) {}
      }
      return null;
    }

    function paintMe(me) {
      if (!me || !me.nick) return;
      var targets = document.querySelectorAll('nav.main a[href*="account"]');
      if (!targets.length) return;
      var avaHtml = IMG_RE.test(me.avatar || '')
        ? '<img class="me-ava" alt="" src="' + esc(me.avatar) + '">'
        : '<i class="me-ava">' + esc(me.nick.charAt(0).toUpperCase()) + '</i>';
      var bdgHtml = '';
      if (me.badges && me.badges.length) {
        bdgHtml = '<span class="nbdgs">' + me.badges.map(function (b) {
          var title = (curLang === 'en' ? b.title_en : b.title_ru) || b.slug || '';
          var inner = IMG_RE.test(b.icon_url || '')
            ? '<img alt="' + esc(title) + '" src="' + esc(b.icon_url) + '">'
            : '<i style="background:' + esc(b.color || '#cfa14a') + '"></i>';
          return '<span class="nbdg" title="' + esc(title) + '">' + inner + '</span>';
        }).join('') + '</span>';
      }
      var html = '<span class="me">' + avaHtml + '<span class="me-nick">' + esc(me.nick) + '</span>' + bdgHtml + '</span>';
      for (var i = 0; i < targets.length; i++) {
        targets[i].innerHTML = html;
      }
    }

    var ses = readSession();
    if (!ses) return;

    var cached = null;
    try { cached = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null'); } catch (e) {}
    if (cached && cached.id === ses.id) {
      paintMe(cached);
      if (Date.now() - (cached.ts || 0) < TTL) return;
    } else if (ses.nick) {
      paintMe({ id: ses.id, nick: ses.nick, avatar: '', badges: [] });
    }

    if (typeof fetch !== 'function') return;
    Promise.all([
      fetch(API + '/rest/v1/profiles?id=eq.' + encodeURIComponent(ses.id) + '&select=nickname,avatar_url', {
        headers: { apikey: PUBKEY }
      }).then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; }),
      fetch(API + '/rest/v1/nick_badges?user_id=eq.' + encodeURIComponent(ses.id) + '&select=slug,title_ru,title_en,color,icon_url', {
        headers: { apikey: PUBKEY }
      }).then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; })
    ]).then(function (res) {
      var prof = (res[0] && res[0][0]) || {};
      var next = {
        id: ses.id,
        nick: prof.nickname || ses.nick || 'Player',
        avatar: prof.avatar_url || '',
        badges: Array.isArray(res[1]) ? res[1] : [],
        ts: Date.now()
      };
      try { localStorage.setItem(CACHE_KEY, JSON.stringify(next)); } catch (e) {}
      paintMe(next);
    }).catch(function () {});
  }

  paintHeaderAccount();

  /* ── Прокрутка и анимации (GPU-only) ───────────────────────────────────── */
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function barHeight() {
    var h = document.querySelector('header.top');
    return h ? h.getBoundingClientRect().height : 64;
  }

  function tagReveals() {
    var els = document.querySelectorAll('section h2, .card, .stat, .rel, details, .panel, .tr');
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (!el.hasAttribute('data-rv')) {
        el.setAttribute('data-rv', el.classList.contains('stat') ? 'zoom' : '');
      }
      var idx = 0;
      var p = el.parentElement;
      if (p && (p.classList.contains('grid') || p.classList.contains('stats') || p.classList.contains('dl') || p.classList.contains('list'))) {
        idx = Array.prototype.indexOf.call(p.children, el);
      }
      el.style.setProperty('--d', Math.min(idx * 0.055, 0.35) + 's');
    }
  }

  function watchReveals() {
    var nodes = document.querySelectorAll('[data-rv]');
    if (!nodes.length) return;
    if (!('IntersectionObserver' in window)) {
      for (var i = 0; i < nodes.length; i++) nodes[i].classList.add('in');
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('in');
        io.unobserve(e.target);
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
    for (var i = 0; i < nodes.length; i++) io.observe(nodes[i]);
  }

  function countUp(el) {
    var raw = el.textContent.trim();
    if (!/^\d{1,7}$/.test(raw)) return;
    var target = parseInt(raw, 10);
    if (target < 2) return;
    var dur = 900, t0 = 0;
    el.textContent = '0';
    function step(ts) {
      if (!t0) t0 = ts;
      var p = Math.min(1, (ts - t0) / dur);
      var v = Math.round(target * (1 - Math.pow(1 - p, 3)));
      el.textContent = String(v);
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = raw;
    }
    requestAnimationFrame(step);
  }

  function watchCounters() {
    var nums = document.querySelectorAll('.stat b');
    if (!nums.length || !('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        countUp(e.target);
        io.unobserve(e.target);
      });
    }, { threshold: 0.5 });
    for (var i = 0; i < nums.length; i++) io.observe(nums[i]);
  }

  function chrome() {
    var bar = document.createElement('div');
    bar.id = 'readProgress';
    document.body.appendChild(bar);

    var top = document.createElement('button');
    top.id = 'toTop';
    top.type = 'button';
    top.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 15l-6-6-6 6"/></svg>';
    top.setAttribute('aria-label', curLang === 'en' ? 'Back to top' : 'Наверх');
    document.body.appendChild(top);
    top.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    });

    var ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        var h = document.documentElement.scrollHeight - window.innerHeight;
        var p = h > 0 ? Math.min(1, window.pageYOffset / h) : 0;
        bar.style.transform = 'scaleX(' + p + ')';
        top.classList.toggle('show', window.pageYOffset > 420);
        ticking = false;
      });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  if (!reduced) {
    tagReveals();
    watchReveals();
    watchCounters();
  } else {
    document.querySelectorAll('[data-rv]').forEach(function (el) { el.classList.add('in'); });
  }
  chrome();

  /* ── Единый статус Hearthhold и проверка веб-версии (app_settings + app_config) ─ */
  var SUPA_API = 'https://zyjhvuhovimorpokiwty.supabase.co';
  var SUPA_KEY = 'sb_publishable_1bj04J3qsO1EqsKPQeSbmg_cBDEtreK';

  var SVG_CLOCK = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/></svg>';
  var SVG_CAL = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>';
  var SVG_STAR = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>';
  var SVG_LOCK = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';
  var SVG_BOOK = '<svg class="ico-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>';
  var SVG_SPARK = '<svg class="ico-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>';
  var SVG_COMP = '<svg class="ico-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88"/></svg>';
  var SVG_GIFT = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 12 20 22 4 22 4 12"/><rect x="2" y="7" width="20" height="5"/><line x1="12" y1="22" x2="12" y2="7"/><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"/><path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"/></svg>';
  var SVG_DL = '<svg class="ico-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>';
  var SVG_BELL = '<svg class="ico-svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>';
  var SVG_USER = '<svg class="ico-svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>';
  var SVG_MUSIC = '<svg class="ico-svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>';
  var SVG_UPDATES = '<svg class="ico-svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z"/></svg>';

  function bi(ru, en) {
    return '<span data-l="ru">' + ru + '</span><span data-l="en">' + en + '</span>';
  }
  function escHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function parseBool(raw, def) {
    if (raw === undefined || raw === null) return def;
    if (typeof raw === 'boolean') return raw;
    var s = String(raw).trim().toLowerCase();
    if (!s || s === 'null' || s === 'undefined') return def;
    if (s === '0' || s === 'false' || s === 'closed' || s === 'off' || s === 'no') return false;
    if (s === '1' || s === 'true' || s === 'open' || s === 'on' || s === 'yes') return true;
    return def;
  }
  function fmtRelease(game, lang) {
    if (!game) return lang === 'en' ? 'Coming soon' : 'Скоро';
    var mode = game.announcement_mode || 'soon';
    var locale = lang === 'en' ? 'en-US' : 'ru-RU';
    function fmtD(iso, withYear) {
      try {
        var dt = new Date(String(iso).slice(0, 10) + 'T00:00:00');
        var opts = withYear
          ? { day: 'numeric', month: 'long', year: 'numeric' }
          : { day: 'numeric', month: 'long' };
        var s = dt.toLocaleDateString(locale, opts);
        return lang === 'en' ? s : s.replace(/\s*г\.?$/, '');
      } catch (e) { return String(iso); }
    }
    if (mode === 'date' && game.announcement_date) {
      return fmtD(game.announcement_date, true);
    }
    if (mode === 'date_range' && game.announcement_date) {
      var d1 = String(game.announcement_date).slice(0, 10);
      var d2 = game.announcement_date_end ? String(game.announcement_date_end).slice(0, 10) : '';
      if (d2 && d2 !== d1) {
        if (d2 < d1) { var tmp = d1; d1 = d2; d2 = tmp; }
        var sameY = d1.slice(0, 4) === d2.slice(0, 4);
        return fmtD(d1, !sameY) + ' – ' + fmtD(d2, true);
      }
      return fmtD(d1, true);
    }
    if (mode === 'quarter' && game.announcement_quarter && game.announcement_year) {
      return lang === 'en'
        ? ('Q' + game.announcement_quarter + ' ' + game.announcement_year)
        : (game.announcement_quarter + ' квартал ' + game.announcement_year);
    }
    if (mode === 'quarter_range' && game.announcement_quarter && game.announcement_year) {
      var q1 = Number(game.announcement_quarter) || 1;
      var y1 = Number(game.announcement_year) || new Date().getFullYear();
      var q2 = Number(game.announcement_quarter_end || q1) || q1;
      var y2 = Number(game.announcement_year_end || y1) || y1;
      if (y2 * 4 + q2 < y1 * 4 + q1) { y2 = y1; q2 = q1; }
      if (y1 === y2 && q1 === q2) {
        return lang === 'en' ? ('Q' + q1 + ' ' + y1) : (q1 + ' квартал ' + y1);
      }
      if (y1 === y2) {
        return lang === 'en' ? ('Q' + q1 + '–Q' + q2 + ' ' + y1) : (q1 + '–' + q2 + ' квартал ' + y1);
      }
      return lang === 'en'
        ? ('Q' + q1 + ' ' + y1 + ' – Q' + q2 + ' ' + y2)
        : (q1 + ' квартал ' + y1 + ' – ' + q2 + ' квартал ' + y2);
    }
    return lang === 'en' ? 'Coming soon' : 'Скоро';
  }
  function getPreviewParams() {
    try {
      var sp = new URLSearchParams(window.location.search);
      return {
        gate: sp.get('hhGate') || '',
        status: sp.get('hhStatus') || ''
      };
    } catch (e) { return { gate: '', status: '' }; }
  }
  function withPreviewParams(href) {
    var pv = getPreviewParams();
    if (!pv.gate && !pv.status) return href;
    try {
      var u = new URL(href, window.location.href);
      if (pv.gate && !u.searchParams.has('hhGate')) u.searchParams.set('hhGate', pv.gate);
      if (pv.status && !u.searchParams.has('hhStatus')) u.searchParams.set('hhStatus', pv.status);
      return u.pathname + u.search + u.hash;
    } catch (e) { return href; }
  }
  function isNativeShell() {
    try {
      if (window.desktop && window.desktop.isDesktop) return true;
      if (window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform()) {
        return true;
      }
      if (!/^https?:$/i.test(window.location.protocol)) return true;
    } catch (e) {}
    return false;
  }

  function unavailBoxHtml(compact, reasonKind) {
    var titleRu = 'Игра сейчас недоступна в браузере';
    var titleEn = 'Game unavailable in browser';
    var subRu = reasonKind === 'preorder'
      ? 'Открыт предзаказ — браузерная версия и автономные сборки откроются в день релиза.'
      : reasonKind === 'announcement'
        ? 'Проект находится на этапе анонса и готовится к выходу.'
        : 'Веб-версия Hearthhold временно отключена студией Pixset Studio.';
    var subEn = reasonKind === 'preorder'
      ? 'Pre-order is open — browser play and standalone builds unlock at release.'
      : reasonKind === 'announcement'
        ? 'Hearthhold is currently announced and in active preparation.'
        : 'Hearthhold Web Edition is temporarily disabled by Pixset Studio.';
    return '<div class="hh-unavail' + (compact ? ' compact' : '') + '" data-hh-unavail="1" role="status">' +
      '<span class="hh-unavail-ico" aria-hidden="true">' + SVG_LOCK + '</span>' +
      '<div><b>' + bi(titleRu, titleEn) + '</b>' +
      (compact ? '' : '<span>' + bi(subRu, subEn) + '</span>') +
      '</div></div>';
  }

  var stateCachePromise = null;
  function fetchHearthholdState(forceFresh) {
    if (stateCachePromise && !forceFresh) return stateCachePromise;
    var pv = getPreviewParams();
    var ctrl = typeof AbortController === 'function' ? new AbortController() : null;
    var tm = ctrl ? setTimeout(function () { try { ctrl.abort(); } catch (e) {} }, 2800) : null;
    var hdr = { apikey: SUPA_KEY, Accept: 'application/json' };
    var p = (typeof fetch === 'function'
      ? Promise.all([
          fetch(SUPA_API + '/rest/v1/games?slug=eq.hearthhold&select=*', { headers: hdr, cache: 'no-store', signal: ctrl ? ctrl.signal : undefined })
            .then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; }),
          fetch(SUPA_API + '/rest/v1/app_settings?key=in.(channel_web,channel_web_hearthhold,channel_windows,channel_android)&select=key,value', { headers: hdr, cache: 'no-store', signal: ctrl ? ctrl.signal : undefined })
            .then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; }),
          fetch(SUPA_API + '/rest/v1/app_config?key=eq.hh_web_open&select=key,value', { headers: hdr, cache: 'no-store', signal: ctrl ? ctrl.signal : undefined })
            .then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; })
        ])
      : Promise.resolve([[], [], []])
    ).then(function (res) {
      if (tm) clearTimeout(tm);
      var gameRow = Array.isArray(res[0]) && res[0][0] ? Object.assign({}, res[0][0]) : { slug: 'hearthhold', title: 'Hearthhold' };
      var settingsRows = Array.isArray(res[1]) ? res[1] : [];
      var cfgRows = Array.isArray(res[2]) ? res[2] : [];
      var settingsMap = {};
      for (var i = 0; i < settingsRows.length; i++) {
        if (settingsRows[i] && settingsRows[i].key) settingsMap[settingsRows[i].key] = settingsRows[i].value;
      }

      if (pv.status === 'preorder') {
        gameRow.is_preorder = true;
        gameRow.is_announcement = false;
        if (!gameRow.announcement_mode) gameRow.announcement_mode = 'quarter';
        if (!gameRow.announcement_quarter) gameRow.announcement_quarter = 2;
        if (!gameRow.announcement_year) gameRow.announcement_year = 2026;
        if (!gameRow.preorder_bonus_ru) gameRow.preorder_bonus_ru = 'Ранний доступ к обновлениям и фирменная тема Hearthhold';
        if (!gameRow.preorder_bonus_en) gameRow.preorder_bonus_en = 'Early update access & exclusive Hearthhold theme';
      } else if (pv.status === 'announcement') {
        gameRow.is_announcement = true;
        gameRow.is_preorder = false;
        if (!gameRow.announcement_mode) gameRow.announcement_mode = 'quarter';
        if (!gameRow.announcement_quarter) gameRow.announcement_quarter = 2;
        if (!gameRow.announcement_year) gameRow.announcement_year = 2026;
      } else if (pv.status === 'available') {
        gameRow.is_announcement = false;
        gameRow.is_preorder = false;
      }

      var status = gameRow.is_announcement ? 'announcement' : (gameRow.is_preorder ? 'preorder' : 'available');
      var webOpen = true;
      if (!isNativeShell()) {
        if (pv.gate === 'closed' || pv.gate === '0' || pv.gate === 'false') webOpen = false;
        else if (pv.gate === 'open' || pv.gate === '1' || pv.gate === 'true') webOpen = true;
        else {
          if (!parseBool(settingsMap.channel_web, true)) webOpen = false;
          if (Object.prototype.hasOwnProperty.call(settingsMap, 'channel_web_hearthhold') && !parseBool(settingsMap.channel_web_hearthhold, true)) {
            webOpen = false;
          }
          for (var c = 0; c < cfgRows.length; c++) {
            if (cfgRows[c] && cfgRows[c].key === 'hh_web_open' && !parseBool(cfgRows[c].value, true)) {
              webOpen = false;
            }
          }
        }
      }

      return {
        game: gameRow,
        status: status,
        isPreorder: status === 'preorder',
        isAnnouncement: status === 'announcement',
        isAvailable: status === 'available',
        webOpen: webOpen,
        settingsMap: settingsMap,
        relRu: fmtRelease(gameRow, 'ru'),
        relEn: fmtRelease(gameRow, 'en'),
        bonusRu: gameRow.preorder_bonus_ru || gameRow.preorder_bonus_en || '',
        bonusEn: gameRow.preorder_bonus_en || gameRow.preorder_bonus_ru || ''
      };
    }).catch(function () {
      if (tm) clearTimeout(tm);
      var status = pv.status === 'preorder' ? 'preorder' : (pv.status === 'announcement' ? 'announcement' : 'available');
      var webOpen = isNativeShell() ? true : !(pv.gate === 'closed' || pv.gate === '0' || pv.gate === 'false');
      return {
        game: { slug: 'hearthhold', title: 'Hearthhold' },
        status: status,
        isPreorder: status === 'preorder',
        isAnnouncement: status === 'announcement',
        isAvailable: status === 'available',
        webOpen: webOpen,
        settingsMap: {},
        relRu: 'Скоро',
        relEn: 'Coming soon',
        bonusRu: '',
        bonusEn: ''
      };
    });
    if (!forceFresh) stateCachePromise = p;
    return p;
  }

  window.HearthholdState = {
    ready: function () { return fetchHearthholdState(false); },
    refresh: function () { stateCachePromise = null; return fetchHearthholdState(true); },
    unavailHtml: unavailBoxHtml
  };

  function setNavPair(anchor, ruText, enText) {
    if (!anchor) return;
    var r = anchor.querySelector('[data-l="ru"]');
    var e = anchor.querySelector('[data-l="en"]');
    if (r) r.textContent = ruText;
    if (e) e.textContent = enText;
  }

  function applyNavStatus(state) {
    var dlLink = document.querySelector('nav.main a[href="/Hearthhold/download/"]');
    var buyLink = document.querySelector('nav.main a[href="/Hearthhold/buy/"]');
    if (state.isPreorder) {
      setNavPair(dlLink, 'РЕЛИЗ', 'RELEASE');
      setNavPair(buyLink, 'ПРЕДЗАКАЗ', 'PRE-ORDER');
    } else if (state.isAnnouncement) {
      setNavPair(dlLink, 'СТАТУС', 'STATUS');
      setNavPair(buyLink, 'АНОНС', 'ANNOUNCED');
    } else {
      setNavPair(dlLink, 'СКАЧАТЬ', 'DOWNLOAD');
      setNavPair(buyLink, 'КУПИТЬ', 'BUY');
    }
    document.querySelectorAll('footer.site a[href$="/buy/"], footer.site a[href$="./buy/"]').forEach(function (a) {
      setNavPair(a, state.isPreorder ? 'Предзаказ' : state.isAnnouncement ? 'Анонс' : 'Купить',
                    state.isPreorder ? 'Pre-order' : state.isAnnouncement ? 'Announced' : 'Buy');
    });
    document.querySelectorAll('footer.site a[href$="/download/"], footer.site a[href$="./download/"]').forEach(function (a) {
      setNavPair(a, state.isPreorder ? 'Релиз' : state.isAnnouncement ? 'Статус' : 'Скачать',
                    state.isPreorder ? 'Release' : state.isAnnouncement ? 'Status' : 'Download');
    });
    var pv = getPreviewParams();
    if (pv.gate || pv.status) {
      document.querySelectorAll('a[href]').forEach(function (a) {
        var raw = a.getAttribute('href') || '';
        if (raw.charAt(0) === '#' || /^mailto:|^https?:/i.test(raw)) return;
        if (raw.indexOf('game/') !== -1 && raw.indexOf('/Hearthhold/game') === -1 && raw !== './game/' && raw !== '../game/') return;
        a.setAttribute('href', withPreviewParams(raw));
      });
    }
  }

  function showGateClosedBanner(state) {
    var existing = document.getElementById('hhGateBanner');
    if (existing) existing.remove();

    var inSub = /\/(wiki|leaderboard|download|updates|music|archive|about|buy|thank-you|banned|account|admin)\//.test(location.pathname);
    var prefix = inSub ? '../' : './';
    var ctaHref = withPreviewParams(prefix + 'download/');
    var ctaLabelRu = 'СТРАНИЦА СКАЧИВАНИЯ';
    var ctaLabelEn = 'DOWNLOADS & STATUS';
    var msgText = curLang === 'en'
      ? 'Hearthhold is currently unavailable in your browser. Browser edition is disabled by Pixset Studio.'
      : 'Игра Hearthhold сейчас недоступна в браузере. Веб-версия временно отключена студией.';

    if (state && state.isPreorder) {
      ctaHref = withPreviewParams(prefix + 'buy/');
      ctaLabelRu = 'К ПРЕДЗАКАЗУ';
      ctaLabelEn = 'PRE-ORDER';
      msgText = curLang === 'en'
        ? ('Hearthhold is currently in pre-order (release: ' + state.relEn + '). Browser play opens on launch.')
        : ('Открыт предзаказ Hearthhold (выход: ' + state.relRu + '). Запуск в браузере откроется в день релиза.');
    } else if (state && state.isAnnouncement) {
      ctaHref = withPreviewParams(prefix + 'about/');
      ctaLabelRu = 'О ПРОЕКТЕ';
      ctaLabelEn = 'ABOUT';
      msgText = curLang === 'en'
        ? ('Hearthhold is announced (' + state.relEn + ') — browser play is not open yet.')
        : ('Hearthhold находится на этапе анонса (' + state.relRu + ') — веб-версия ещё не открыта.');
    }

    var closeLabel = curLang === 'en' ? 'Dismiss notice' : 'Закрыть уведомление';

    var host = document.createElement('div');
    host.id = 'hhGateBanner';
    host.className = 'gate-banner';
    host.setAttribute('role', 'status');
    host.innerHTML =
      '<div class="gate-banner-inner">' +
        '<div class="gate-banner-left">' +
          '<span class="gate-banner-ico" aria-hidden="true">' + SVG_LOCK + '</span>' +
          '<span>' + escHtml(msgText) + '</span>' +
        '</div>' +
        '<div class="gate-banner-actions">' +
          '<a class="btn small" href="' + ctaHref + '">' + (curLang === 'en' ? ctaLabelEn : ctaLabelRu) + '</a>' +
          '<button type="button" class="gate-banner-close" aria-label="' + closeLabel + '">' +
            '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M18 6L6 18M6 6l12 12"/></svg>' +
          '</button>' +
        '</div>' +
      '</div>';

    var mainEl = document.querySelector('main');
    if (mainEl) mainEl.insertBefore(host, mainEl.firstChild);
    else document.body.insertBefore(host, document.body.firstChild);

    var closeBtn = host.querySelector('.gate-banner-close');
    if (closeBtn) closeBtn.addEventListener('click', function () { host.remove(); });
  }

  function applyHomeStatus(state) {
    var hero = document.querySelector('.hero.wrap');
    if (!hero) return;
    var playWrap = document.getElementById('play');
    if (!playWrap) return;

    var statusBar = document.getElementById('hhHeroStatus');
    if (!statusBar) {
      statusBar = document.createElement('div');
      statusBar.id = 'hhHeroStatus';
      statusBar.className = 'hh-hero-status';
      hero.insertBefore(statusBar, playWrap);
    }

    var ghostRow = document.getElementById('hhHeroLinks') || (playWrap.nextElementSibling && playWrap.nextElementSibling.tagName === 'P' ? playWrap.nextElementSibling : null);
    var heroNote = document.getElementById('hhHeroNote') || (ghostRow && ghostRow.nextElementSibling && ghostRow.nextElementSibling.tagName === 'P' ? ghostRow.nextElementSibling : null);
    var ctaTitle = document.querySelector('#cta h2');
    var ctaLeads = document.querySelectorAll('#cta p.lead');
    var ctaBtns = document.querySelector('#cta .btns');

    if (state.isPreorder) {
      var relIc = (state.game && state.game.announcement_mode === 'soon') ? SVG_CLOCK : SVG_CAL;
      statusBar.hidden = false;
      statusBar.innerHTML =
        '<span class="hh-status-pill">' + SVG_STAR + bi('ОТКРЫТ ПРЕДЗАКАЗ', 'PRE-ORDER OPEN') + '</span>' +
        '<span class="hh-status-when">' + relIc + bi('Выход: ' + escHtml(state.relRu), 'Release: ' + escHtml(state.relEn)) + '</span>';

      playWrap.innerHTML =
        '<a class="btn primary" href="' + withPreviewParams('./buy/') + '">' +
          bi(SVG_SPARK + 'ОФОРМИТЬ ПРЕДЗАКАЗ<small>выход: ' + escHtml(state.relRu) + '</small>',
             SVG_SPARK + 'PLACE PRE-ORDER<small>release: ' + escHtml(state.relEn) + '</small>') +
        '</a>' +
        '<a class="btn" href="' + withPreviewParams('./wiki/') + '">' +
          bi(SVG_BOOK + 'ЭНЦИКЛОПЕДИЯ<small>постройки · профессии · фауна</small>',
             SVG_BOOK + 'WIKI GUIDE<small>buildings · jobs · wildlife</small>') +
        '</a>';

      if (ghostRow) {
        ghostRow.innerHTML =
          '<a class="btn ghost" href="' + withPreviewParams('./download/') + '">' + SVG_DL + bi('СТРАНИЦА РЕЛИЗА И ПЛАТФОРМЫ', 'RELEASE &amp; PLATFORMS') + '</a> ' +
          '<a class="btn ghost" href="' + withPreviewParams('./music/') + '">' + SVG_MUSIC + bi('САУНДТРЕК И АМБИЕНТ', 'ORIGINAL SOUNDTRACK') + '</a> ' +
          '<a class="btn ghost" href="' + withPreviewParams('./updates/') + '">' + SVG_UPDATES + bi('ЖУРНАЛ ОБНОВЛЕНИЙ', 'CHANGELOG') + '</a>';
      }
      if (heroNote) {
        var preNoteRu = 'Сейчас открыт предзаказ Hearthhold.' + (state.bonusRu ? ' Бонус: ' + escHtml(state.bonusRu) + '.' : '') + (state.webOpen ? '' : ' Веб-версия откроется после релиза.');
        var preNoteEn = 'Hearthhold pre-orders are open now.' + (state.bonusEn ? ' Bonus: ' + escHtml(state.bonusEn) + '.' : '') + (state.webOpen ? '' : ' Browser play unlocks at release.');
        heroNote.innerHTML = bi(preNoteRu, preNoteEn);
      }
      if (ctaTitle) ctaTitle.innerHTML = bi('ОФОРМИТЬ ПРЕДЗАКАЗ', 'PRE-ORDER HEARTHHOLD');
      if (ctaLeads.length >= 2) {
        ctaLeads[0].textContent = 'Закрепите лицензию и фирменную тему Hearthhold заранее — ожидаемый выход: ' + state.relRu + '.';
        ctaLeads[1].textContent = 'Reserve your licence and Hearthhold studio theme ahead of launch — expected release: ' + state.relEn + '.';
      }
      if (ctaBtns) {
        ctaBtns.innerHTML =
          '<a class="btn primary" href="' + withPreviewParams('./buy/') + '">' +
            bi(SVG_SPARK + 'ОФОРМИТЬ ПРЕДЗАКАЗ<small>все платформы в одной лицензии</small>',
               SVG_SPARK + 'PLACE PRE-ORDER<small>every platform in one licence</small>') +
          '</a>' +
          '<a class="btn" href="' + withPreviewParams('./account/') + '">' +
            bi(SVG_USER + 'АККАУНТ И СТАТУС<small>лицензия · профиль студии</small>',
               SVG_USER + 'ACCOUNT &amp; STATUS<small>licence · studio profile</small>') +
          '</a>';
      }
      return;
    }

    if (state.isAnnouncement) {
      var annIc = (state.game && state.game.announcement_mode === 'soon') ? SVG_CLOCK : SVG_CAL;
      statusBar.hidden = false;
      statusBar.innerHTML =
        '<span class="hh-status-pill ann">' + SVG_BELL + bi('АНОНС ПРОЕКТА', 'ANNOUNCED') + '</span>' +
        '<span class="hh-status-when">' + annIc + bi('Ориентир выхода: ' + escHtml(state.relRu), 'Target window: ' + escHtml(state.relEn)) + '</span>';

      playWrap.innerHTML =
        '<a class="btn primary" href="' + withPreviewParams('./about/') + '">' +
          bi(SVG_COMP + 'О ПРОЕКТЕ И МИРЕ<small>особенности · архитектура</small>',
             SVG_COMP + 'ABOUT HEARTHHOLD<small>features · architecture</small>') +
        '</a>' +
        '<a class="btn" href="' + withPreviewParams('./wiki/') + '">' +
          bi(SVG_BOOK + 'ЭНЦИКЛОПЕДИЯ<small>постройки · профессии · фауна</small>',
             SVG_BOOK + 'WIKI GUIDE<small>buildings · jobs · wildlife</small>') +
        '</a>';

      if (ghostRow) {
        ghostRow.innerHTML =
          '<a class="btn ghost" href="' + withPreviewParams('./download/') + '">' + SVG_DL + bi('СТАТУС РЕЛИЗА', 'RELEASE STATUS') + '</a> ' +
          '<a class="btn ghost" href="' + withPreviewParams('./music/') + '">' + SVG_MUSIC + bi('САУНДТРЕК И АМБИЕНТ', 'ORIGINAL SOUNDTRACK') + '</a> ' +
          '<a class="btn ghost" href="' + withPreviewParams('./updates/') + '">' + SVG_UPDATES + bi('ЖУРНАЛ ОБНОВЛЕНИЙ', 'CHANGELOG') + '</a>';
      }
      if (heroNote) {
        heroNote.innerHTML = bi(
          'Hearthhold находится в разработке и готовится к выходу (' + escHtml(state.relRu) + ').',
          'Hearthhold is currently announced and in development (' + escHtml(state.relEn) + ').'
        );
      }
      if (ctaTitle) ctaTitle.innerHTML = bi('СЛЕДИТЕ ЗА ВЫХОДОМ', 'FOLLOW DEVELOPMENT');
      if (ctaLeads.length >= 2) {
        ctaLeads[0].textContent = 'Ориентировочный срок выхода Hearthhold: ' + state.relRu + '. Делимся новостями по мере готовности.';
        ctaLeads[1].textContent = 'Target Hearthhold launch window: ' + state.relEn + '. Follow updates as milestones arrive.';
      }
      if (ctaBtns) {
        ctaBtns.innerHTML =
          '<a class="btn primary" href="' + withPreviewParams('./updates/') + '">' +
            bi(SVG_BELL + 'ЖУРНАЛ ОБНОВЛЕНИЙ<small>этапы разработки</small>',
               SVG_BELL + 'DEVELOPMENT LOG<small>latest milestones</small>') +
          '</a>' +
          '<a class="btn" href="' + withPreviewParams('./account/') + '">' +
            bi(SVG_USER + 'АККАУНТ СТУДИИ<small>профиль Pixset Studio</small>',
               SVG_USER + 'STUDIO ACCOUNT<small>Pixset Studio profile</small>') +
          '</a>';
      }
      return;
    }

    statusBar.hidden = true;
    if (!state.webOpen) {
      playWrap.innerHTML =
        unavailBoxHtml(false, 'gate') +
        '<a class="btn" href="' + withPreviewParams('./download/') + '">' +
          bi(SVG_DL + 'СБОРКИ И СТАТУС<small>Windows · Android · статус веб</small>',
             SVG_DL + 'BUILDS &amp; STATUS<small>Windows · Android · web status</small>') +
        '</a>' +
        '<a class="btn" href="' + withPreviewParams('./wiki/') + '">' +
          bi(SVG_BOOK + 'ЭНЦИКЛОПЕДИЯ<small>постройки · профессии · фауна</small>',
             SVG_BOOK + 'WIKI GUIDE<small>buildings · jobs · wildlife</small>') +
        '</a>';

      if (heroNote) {
        heroNote.innerHTML = bi(
          'Игра сейчас недоступна в браузере. Проверяйте доступность автономных сборок в разделе «Скачать».',
          'Browser edition is currently disabled. Check desktop and mobile build availability on the Download page.'
        );
      }
      if (ctaBtns) {
        ctaBtns.innerHTML =
          unavailBoxHtml(false, 'gate') +
          '<a class="btn" href="' + withPreviewParams('./account/') + '">' +
            bi(SVG_USER + 'АККАУНТ И СОХРАНЕНИЯ<small>резервная копия · профиль студии</small>',
               SVG_USER + 'ACCOUNT &amp; SAVES<small>save backup · studio profile</small>') +
          '</a>';
      }
    }
  }

  function applySubpagePlayLinks(state) {
    var path = location.pathname;
    if (/\/download\/|\/account\/|\/admin\/|\/banned\//.test(path)) return;

    var archLive = document.getElementById('hhArchiveLiveCard');
    if (archLive) {
      var badge = archLive.querySelector('.badge');
      var h3 = archLive.querySelector('h3');
      var pRu = archLive.querySelector('p[data-l="ru"]');
      var pEn = archLive.querySelector('p[data-l="en"]');
      var playBtn = archLive.querySelector('a[href*="game/"]');
      if (state.isPreorder) {
        if (badge) { badge.classList.remove('off'); badge.innerHTML = bi('ПРЕДЗАКАЗ', 'PRE-ORDER'); }
        if (h3) h3.innerHTML = bi('Релизная сборка готовится', 'Release build in preparation');
        if (pRu) pRu.textContent = 'Идёт этап предзаказа (' + state.relRu + '). Публичный запуск откроется вместе с релизом.';
        if (pEn) pEn.textContent = 'Hearthhold is in pre-order (' + state.relEn + '). Public play unlocks on launch.';
        if (playBtn) {
          playBtn.href = withPreviewParams('../buy/');
          playBtn.innerHTML = bi('ОФОРМИТЬ ПРЕДЗАКАЗ', 'PRE-ORDER');
        }
        return;
      }
      if (state.isAnnouncement) {
        if (badge) { badge.classList.add('off'); badge.innerHTML = bi('АНОНС', 'ANNOUNCED'); }
        if (h3) h3.innerHTML = bi('В разработке', 'In Development');
        if (pRu) pRu.textContent = 'Проект объявлен (' + state.relRu + '). Запуск сборки пока закрыт до выхода первой доступной версии.';
        if (pEn) pEn.textContent = 'Project announced (' + state.relEn + '). Browser launch opens when the first public version arrives.';
        if (playBtn) {
          playBtn.href = withPreviewParams('../about/');
          playBtn.classList.remove('primary');
          playBtn.innerHTML = bi('О ПРОЕКТЕ', 'ABOUT');
        }
        return;
      }
      if (!state.webOpen) {
        if (badge) { badge.classList.add('off'); badge.innerHTML = bi('ОТКЛЮЧЕНО', 'DISABLED'); }
        if (pRu) pRu.textContent = 'Веб-версия Hearthhold временно отключена студией и сейчас недоступна в браузере.';
        if (pEn) pEn.textContent = 'Hearthhold Web Edition is temporarily disabled by Pixset Studio.';
        if (playBtn) {
          playBtn.hidden = true;
          if (!archLive.querySelector('[data-hh-unavail]')) {
            playBtn.insertAdjacentHTML('afterend', unavailBoxHtml(true, 'gate'));
          }
        }
        return;
      }
    }

    if (state.isAvailable && state.webOpen) return;

    var links = document.querySelectorAll('a[href]');
    for (var i = 0; i < links.length; i++) {
      var a = links[i];
      var hrefAttr = a.getAttribute('href') || '';
      if (!/(^|\.\.?\/|\/Hearthhold\/)game(\/|$|\?)/.test(hrefAttr)) continue;

      if (state.isPreorder) {
        a.href = withPreviewParams('../buy/');
        a.innerHTML = SVG_SPARK + bi('ОФОРМИТЬ ПРЕДЗАКАЗ', 'PRE-ORDER HEARTHHOLD');
      } else if (state.isAnnouncement) {
        a.href = withPreviewParams('../download/');
        a.classList.remove('primary');
        a.innerHTML = SVG_BELL + bi('СТАТУС РЕЛИЗА', 'RELEASE STATUS');
      } else if (!state.webOpen) {
        a.hidden = true;
        if (!a.parentElement || !a.parentElement.querySelector('[data-hh-unavail]')) {
          a.insertAdjacentHTML('afterend', unavailBoxHtml(false, 'gate'));
        }
      }
    }
  }

  function applyGlobalState(state) {
    applyNavStatus(state);
    applyHomeStatus(state);
    applySubpagePlayLinks(state);
  }

  fetchHearthholdState(false).then(applyGlobalState);

  (function checkGateQueryBanner() {
    try {
      var url = new URL(window.location.href);
      if (url.searchParams.get('gate') === 'closed') {
        fetchHearthholdState(false).then(function (st) {
          showGateClosedBanner(st);
        });
        url.searchParams.delete('gate');
        if (window.history && typeof window.history.replaceState === 'function') {
          window.history.replaceState(null, '', url.pathname + url.search + url.hash);
        }
      }
    } catch (e) {}
  })();

  window.addEventListener('hearthhold:lang', function () {
    if (document.getElementById('hhGateBanner')) {
      fetchHearthholdState(false).then(showGateClosedBanner);
    }
  });

  function checkHhWebAccess() {
    return fetchHearthholdState(true).then(function (st) {
      if (!st.webOpen || !st.isAvailable) return { ok: false, state: st };
      return { ok: true, state: st };
    });
  }

  /* ── Последовательность запуска игры (#launchFx) ───────────────────────── */
  function launchSequence() {
    var LINES_RU = ['ПРОГРЕВ ОЧАГА…', 'ИНИЦИАЛИЗАЦИЯ СЕМЕНИ МИРА…', 'ЗАГРУЗКА 3D-СЕКТОРОВ…', 'ГОТОВО'];
    var LINES_EN = ['KINDLING THE HEARTH…', 'INITIALIZING WORLD SEED…', 'LOADING 3D SECTORS…', 'READY'];
    var launching = false;

    document.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('a[href]') : null;
      if (!a || launching) return;
      var hrefAttr = a.getAttribute('href') || '';
      if (!/(^|\.\.?\/|\/Hearthhold\/)game(\/|$|\?)/.test(hrefAttr)) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      if (a.target && a.target !== '_self') return;
      e.preventDefault();

      var targetUrl = withPreviewParams(a.href);
      launching = true;

      checkHhWebAccess().then(function (res) {
        if (!res.ok) {
          launching = false;
          applyGlobalState(res.state);
          showGateClosedBanner(res.state);
          window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
          return;
        }

        var inSub = /\/(wiki|leaderboard|download|updates|music|archive|about|buy|thank-you|banned|account|admin)\//.test(location.pathname);
        var logoSrc = (inSub ? '../assets/logo.png' : './assets/logo.png');
        var lines = curLang === 'en' ? LINES_EN : LINES_RU;

        var fx = document.createElement('div');
        fx.id = 'launchFx';
        fx.innerHTML =
          '<div class="fxInner">' +
            '<img class="fxLogo" src="' + logoSrc + '" alt="">' +
            '<div class="fxTitle">HEARTHHOLD</div>' +
            '<div class="fxLog"></div>' +
            '<div class="fxBar"><i></i></div>' +
          '</div>';
        document.body.appendChild(fx);
        void fx.offsetWidth;
        fx.classList.add('on');

        var log = fx.querySelector('.fxLog');
        var i = 0;
        var step = reduced ? 80 : 300;
        log.textContent = lines[0];
        var tick = setInterval(function () {
          i++;
          if (i < lines.length) log.textContent = lines[i];
          else clearInterval(tick);
        }, step);

        setTimeout(function () { window.location.href = targetUrl; }, reduced ? 220 : 1250);
      });
    });

    window.addEventListener('pageshow', function (ev) {
      launching = false;
      if (!ev.persisted) return;
      var old = document.getElementById('launchFx');
      if (old) old.remove();
    });
  }
  launchSequence();

  /* ── Вики: живой поиск по оглавлению (#tocFind) и активный якорь ───────── */
  (function initWiki() {
    var list = document.getElementById('tocList');
    if (!list) return;
    var find = document.getElementById('tocFind');
    var links = [];
    var hay = [];
    var sections = [];

    function rebuildWikiIndex() {
      links = [].slice.call(list.querySelectorAll('a'));
      hay = links.map(function (a) {
        var href = a.getAttribute('href') || '';
        var sec = href.charAt(0) === '#' ? document.getElementById(href.slice(1)) : null;
        return (a.textContent + ' ' + (sec ? sec.textContent : '')).toLowerCase();
      });
      sections = links
        .map(function (a) {
          var href = a.getAttribute('href') || '';
          return href.charAt(0) === '#' ? document.getElementById(href.slice(1)) : null;
        })
        .filter(Boolean);
      if (find && find.value.trim()) find.dispatchEvent(new Event('input'));
      markActive();
    }

    if (find) {
      find.addEventListener('input', function () {
        var q = find.value.trim().toLowerCase();
        links.forEach(function (a, i) {
          a.style.display = (!q || (hay[i] && hay[i].indexOf(q) !== -1)) ? '' : 'none';
        });
      });
      find.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
          find.value = '';
          find.dispatchEvent(new Event('input'));
        }
      });
    }

    function markActive() {
      var best = null, bestTop = -Infinity, off = barHeight() + 20;
      for (var i = 0; i < sections.length; i++) {
        var top = sections[i].getBoundingClientRect().top - off;
        if (top <= 0 && top > bestTop) { bestTop = top; best = sections[i]; }
      }
      if (!best) best = sections[0];
      links.forEach(function (a) {
        a.classList.toggle('active', !!best && a.getAttribute('href') === '#' + best.id);
      });
    }

    var ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () { markActive(); ticking = false; });
    }, { passive: true });
    rebuildWikiIndex();

    import('/assets/pixset-wiki-cms.js')
      .then(function (cms) {
        return cms.bootSectionWikiCms('hearthhold', { afterUpdate: rebuildWikiIndex });
      })
      .catch(function () {});
  })();

  /* ── Музыкальный плеер (без эмодзи, горячие клавиши) ───────────────────── */
  (function initMusicPlayer() {
    var listEl = document.getElementById('list');
    if (!listEl) return;

    var tracks = [
      { id: 'hearth_ballad',       ru: 'БАЛЛАДА ОЧАГА',      subRu: 'спокойная лютня у ночного огня',        subEn: 'quiet lute by the night hearth',     file: 'hearth_ballad.mp3',       dur: '1:00' },
      { id: 'morning_meadow',      ru: 'УТРЕННИЙ ЛУГ',       subRu: 'пробуждение деревни на рассвете',       subEn: 'village waking at sunrise',          file: 'morning_meadow.mp3',      dur: '1:00' },
      { id: 'spring_brook',        ru: 'ВЕСЕННЯЯ КАПЕЛЬ',    subRu: 'талая вода, ручьи и первый сев',        subEn: 'thawing streams and spring sowing',  file: 'spring_brook.mp3',        dur: '1:00' },
      { id: 'lute_tavern',         ru: 'ДЕРЕВЕНСКАЯ ЛЮТНЯ',  subRu: 'праздничный вечер у костра',            subEn: 'festive evening round the bonfire',  file: 'lute_tavern.mp3',         dur: '1:00' },
      { id: 'forest_rain',         ru: 'ЛЕСНОЙ ДОЖДЬ',       subRu: 'шум листвы и капли в сосновом бору',   subEn: 'canopy leaves and pine woodland rain', file: 'forest_rain.mp3',       dur: '1:00' },
      { id: 'nordic_fjord',        ru: 'СЕВЕРНЫЙ ФЬОРД',     subRu: 'высокие скалы, туман и ветер с моря',   subEn: 'granite cliffs, fog and sea breeze', file: 'nordic_fjord.mp3',        dur: '1:00' },
      { id: 'harvest_kalimba',     ru: 'ОСЕННИЙ УРОЖАЙ',     subRu: 'перезвон калимбы и золотые колосья',    subEn: 'warm kalimba chimes and ripe wheat', file: 'harvest_kalimba.mp3',     dur: '1:00' },
      { id: 'winter_cathedral',    ru: 'ЗИМНИЙ СОБОР',       subRu: 'холодный хор и метель за стенами',      subEn: 'frost choir and howling blizzard',   file: 'winter_cathedral.mp3',    dur: '1:00' },
      { id: 'ancestral_chronicle', ru: 'ЛЕТОПИСЬ ПРЕДКОВ',   subRu: 'виолончель и гусли старой эпохи',       subEn: 'cello and gusli of ancient kings',   file: 'ancestral_chronicle.mp3', dur: '1:00' },
      { id: 'starlight_celesta',   ru: 'ЗВЁЗДНАЯ ЧЕЛЕСТА',   subRu: 'ясная зимняя ночь над поселением',      subEn: 'clear starry frost above the keep',  file: 'starlight_celesta.mp3',   dur: '1:00' }
    ];

    var titleMapEn = {
      hearth_ballad: 'HEARTH BALLAD',
      morning_meadow: 'MORNING MEADOW',
      spring_brook: 'SPRING AWAKENING',
      lute_tavern: 'VILLAGE LUTE',
      forest_rain: 'FOREST RAIN',
      nordic_fjord: 'NORDIC FJORD',
      harvest_kalimba: 'AUTUMN HARVEST',
      winter_cathedral: 'WINTER CATHEDRAL',
      ancestral_chronicle: 'ANCESTRAL CHRONICLE',
      starlight_celesta: 'STARLIGHT CELESTA'
    };

    var ICON_PLAY = '<svg class="ico-svg" viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><polygon points="6,4 20,12 6,20"/></svg>';
    var ICON_PAUSE = '<svg class="ico-svg" viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>';

    var rows = [];
    var audio = null;
    var idx = -1;
    var isPlaying = false;

    var toggleBtn = document.getElementById('toggle');
    var prevBtn = document.getElementById('prev');
    var nextBtn = document.getElementById('next');
    var volSlider = document.getElementById('vol');
    var nowEl = document.getElementById('nowTrack');

    tracks.forEach(function (t, i) {
      var row = document.createElement('div');
      row.className = 'tr';
      row.setAttribute('data-rv', '');
      row.innerHTML =
        '<span class="ico">' + (i + 1 < 10 ? '0' + (i + 1) : String(i + 1)) + '</span>' +
        '<span class="nm"><b><span data-l="ru">' + t.ru + '</span><span data-l="en">' + titleMapEn[t.id] + '</span></b>' +
        '<span><span data-l="ru">' + t.subRu + '</span><span data-l="en">' + t.subEn + '</span></span>' +
        '<span class="bar"><i></i></span></span>' +
        '<span class="dur">' + t.dur + '</span>';
      row.addEventListener('click', function () { select(i); });
      listEl.appendChild(row);
      rows.push(row);
    });

    if (!reduced) watchReveals();

    function paint() {
      rows.forEach(function (r, i) {
        r.classList.toggle('on', i === idx);
        var bar = r.querySelector('.bar i');
        if (i !== idx && bar) bar.style.width = '0%';
      });
      if (toggleBtn) {
        var label = isPlaying
          ? (curLang === 'en' ? 'PAUSE' : 'ПАУЗА')
          : (curLang === 'en' ? 'PLAY' : 'ИГРАТЬ');
        toggleBtn.innerHTML = (isPlaying ? ICON_PAUSE : ICON_PLAY) + '<span>' + label + '</span>';
      }
      if (nowEl && idx >= 0) {
        var t = tracks[idx];
        nowEl.textContent = (curLang === 'en' ? titleMapEn[t.id] : t.ru);
      }
    }

    function select(i) {
      i = (i + tracks.length) % tracks.length;
      if (i === idx && audio) {
        if (isPlaying) {
          audio.pause();
          isPlaying = false;
        } else {
          audio.play().catch(function () {});
          isPlaying = true;
        }
        paint();
        return;
      }
      if (audio) {
        audio.pause();
        audio = null;
      }
      idx = i;
      audio = new Audio('../assets/audio/' + tracks[i].file);
      audio.volume = volSlider ? parseFloat(volSlider.value) / 100 : 0.8;
      audio.addEventListener('timeupdate', function () {
        var r = rows[idx];
        if (r && audio.duration) {
          r.querySelector('.bar i').style.width = ((audio.currentTime / audio.duration) * 100).toFixed(1) + '%';
        }
      });
      audio.addEventListener('ended', function () {
        select(idx + 1);
      });
      audio.play().then(function () {
        isPlaying = true;
        paint();
      }).catch(function () {
        isPlaying = false;
        paint();
      });
      paint();
    }

    if (toggleBtn) {
      toggleBtn.addEventListener('click', function () {
        select(idx < 0 ? 0 : idx);
      });
    }
    if (prevBtn) prevBtn.addEventListener('click', function () { select(idx <= 0 ? tracks.length - 1 : idx - 1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { select(idx < 0 ? 0 : idx + 1); });
    if (volSlider) {
      volSlider.addEventListener('input', function () {
        if (audio) audio.volume = parseFloat(volSlider.value) / 100;
      });
    }

    document.addEventListener('keydown', function (e) {
      if (e.target && /INPUT|TEXTAREA|BUTTON/.test(e.target.tagName)) return;
      if (e.code === 'Space') { e.preventDefault(); if (toggleBtn) toggleBtn.click(); }
      else if (e.code === 'ArrowDown' || e.code === 'ArrowRight') select(idx < 0 ? 0 : idx + 1);
      else if (e.code === 'ArrowUp' || e.code === 'ArrowLeft') select(idx <= 0 ? tracks.length - 1 : idx - 1);
    });

    window.addEventListener('hearthhold:lang', paint);
    paint();
  })();
})();
