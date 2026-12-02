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

  /* ── Плашка закрытой веб-версии (?gate=closed) и предпроверка hh_web_open ─ */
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

  function showGateClosedBanner() {
    var existing = document.getElementById('hhGateBanner');
    if (existing) existing.remove();

    var inSub = /\/(wiki|leaderboard|download|updates|music|archive|about|buy|thank-you|banned|account)\//.test(location.pathname);
    var dlHref = inSub ? '../download/' : './download/';
    var msgText = curLang === 'en'
      ? 'Hearthhold Web Edition is temporarily disabled by Pixset Studio. Download the Desktop or Android build from the Download page.'
      : 'Веб-версия Hearthhold временно отключена студией. Вы можете скачать сборку для ПК или Android на странице скачивания.';
    var dlLabel = curLang === 'en' ? 'DOWNLOAD BUILDS' : 'СКАЧАТЬ СБОРКИ';
    var closeLabel = curLang === 'en' ? 'Dismiss notice' : 'Закрыть уведомление';

    var host = document.createElement('div');
    host.id = 'hhGateBanner';
    host.className = 'gate-banner';
    host.setAttribute('role', 'status');
    host.innerHTML =
      '<div class="gate-banner-inner">' +
        '<div class="gate-banner-left">' +
          '<span class="gate-banner-ico" aria-hidden="true">' +
            '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2">' +
              '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>' +
            '</svg>' +
          '</span>' +
          '<span>' + msgText + '</span>' +
        '</div>' +
        '<div class="gate-banner-actions">' +
          '<a class="btn small" href="' + dlHref + '">' + dlLabel + '</a>' +
          '<button type="button" class="gate-banner-close" aria-label="' + closeLabel + '">' +
            '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M18 6L6 18M6 6l12 12"/></svg>' +
          '</button>' +
        '</div>' +
      '</div>';

    var mainEl = document.querySelector('main');
    if (mainEl) mainEl.insertBefore(host, mainEl.firstChild);
    else document.body.insertBefore(host, document.body.firstChild);

    var closeBtn = host.querySelector('.gate-banner-close');
    if (closeBtn) {
      closeBtn.addEventListener('click', function () { host.remove(); });
    }
  }

  (function checkGateQueryBanner() {
    try {
      var url = new URL(window.location.href);
      if (url.searchParams.get('gate') === 'closed') {
        showGateClosedBanner();
        url.searchParams.delete('gate');
        if (window.history && typeof window.history.replaceState === 'function') {
          window.history.replaceState(null, '', url.pathname + url.search + url.hash);
        }
      }
    } catch (e) {}
  })();

  window.addEventListener('hearthhold:lang', function () {
    if (document.getElementById('hhGateBanner')) showGateClosedBanner();
  });

  function checkHhWebAccess() {
    if (isNativeShell()) return Promise.resolve(true);
    try {
      var q = new URLSearchParams(window.location.search).get('hhGate');
      if (q === 'closed' || q === '0' || q === 'false') return Promise.resolve(false);
      if (q === 'open' || q === '1' || q === 'true') return Promise.resolve(true);
    } catch (e) {}
    if (typeof fetch !== 'function') return Promise.resolve(true);
    var API = 'https://zyjhvuhovimorpokiwty.supabase.co';
    var PUBKEY = 'sb_publishable_1bj04J3qsO1EqsKPQeSbmg_cBDEtreK';
    var ctrl = typeof AbortController === 'function' ? new AbortController() : null;
    var tm = ctrl ? setTimeout(function () { try { ctrl.abort(); } catch (e) {} }, 2500) : null;
    return fetch(API + '/rest/v1/app_config?key=eq.hh_web_open&select=value', {
      headers: { apikey: PUBKEY, Accept: 'application/json' },
      cache: 'no-store',
      signal: ctrl ? ctrl.signal : undefined
    })
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(function (rows) {
        if (tm) clearTimeout(tm);
        if (!Array.isArray(rows) || !rows.length) return true;
        var v = String(rows[0] && rows[0].value != null ? rows[0].value : '1').trim().toLowerCase();
        return v !== '0' && v !== 'false' && v !== 'closed' && v !== 'off';
      })
      .catch(function () {
        if (tm) clearTimeout(tm);
        return true;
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
      if (!/(^|\.\.?\/)game(\/|$)/.test(hrefAttr)) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      if (a.target && a.target !== '_self') return;
      e.preventDefault();

      var targetUrl = a.href;
      launching = true;

      checkHhWebAccess().then(function (open) {
        if (!open) {
          launching = false;
          showGateClosedBanner();
          window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
          return;
        }

        var inSub = /\/(wiki|leaderboard|download|updates|music|archive|about|buy|thank-you|banned|account)\//.test(location.pathname);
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
    var links = [].slice.call(list.querySelectorAll('a'));
    var find = document.getElementById('tocFind');

    if (find) {
      var hay = links.map(function (a) {
        var sec = document.querySelector(a.getAttribute('href'));
        return (a.textContent + ' ' + (sec ? sec.textContent : '')).toLowerCase();
      });
      find.addEventListener('input', function () {
        var q = find.value.trim().toLowerCase();
        links.forEach(function (a, i) {
          a.style.display = (!q || hay[i].indexOf(q) !== -1) ? '' : 'none';
        });
      });
      find.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
          find.value = '';
          find.dispatchEvent(new Event('input'));
        }
      });
    }

    var sections = links
      .map(function (a) { return document.querySelector(a.getAttribute('href')); })
      .filter(Boolean);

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
    markActive();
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
