// Интерактивная карта прогресса по 11 мирам (Пролог + 10 основных + Призма-Аномалия + Чёрная дыра)
// и сводка коллекций Byte Blaster для профилей Pixset Studio (/u/, /account/, /byte-blaster/account/).
// Только SVG-иконки, без эмодзи, полная поддержка RU/EN.
(function (root) {
  'use strict';

  var WORLDS = [
    {
      id: 11, code: 'PR', start: 0, end: 0, count: 1, kind: 'prologue', col: '#4affa0',
      ru: 'ЛАБ. ЧЭН-7', en: 'LAB CHEN-7',
      subRu: 'Пролог · Обучение', subEn: 'Prologue · Training',
      miniRu: null, miniEn: null, bossRu: null, bossEn: null,
      wikiHash: '#prologue'
    },
    {
      id: 0, code: '01', start: 1, end: 10, count: 10, kind: 'main', col: '#00e5ff',
      ru: 'КИБЕР-СИТИ', en: 'CYBER CITY',
      subRu: 'Уровни 1–10', subEn: 'Levels 1–10',
      miniRu: 'СТРАЖ-05', miniEn: 'SENTINEL-05', bossRu: 'СТРАЖ-X', bossEn: 'GUARDIAN-X',
      wikiHash: '#worlds'
    },
    {
      id: 1, code: '02', start: 11, end: 20, count: 10, kind: 'main', col: '#4affa0',
      ru: 'НЕОНОВЫЕ ДЖУНГЛИ', en: 'NEON JUNGLE',
      subRu: 'Уровни 11–20', subEn: 'Levels 11–20',
      miniRu: 'ШИП-ОХОТНИК', miniEn: 'THORN STALKER', bossRu: 'КОРОЛЕВА ЛОЗ', bossEn: 'VINE QUEEN',
      wikiHash: '#worlds'
    },
    {
      id: 2, code: '03', start: 21, end: 30, count: 10, kind: 'main', col: '#ff6a22',
      ru: 'ЛАВОВЫЙ МИР', en: 'LAVA WORLD',
      subRu: 'Уровни 21–30', subEn: 'Levels 21–30',
      miniRu: 'МАГМОПЁС', miniEn: 'MAGMA HOUND', bossRu: 'ЯДРО ИНФЕРНО', bossEn: 'INFERNO CORE',
      wikiHash: '#worlds'
    },
    {
      id: 3, code: '04', start: 31, end: 40, count: 10, kind: 'main', col: '#88ddff',
      ru: 'ЛЕДЯНЫЕ ПЕЩЕРЫ', en: 'ICE CAVES',
      subRu: 'Уровни 31–40', subEn: 'Levels 31–40',
      miniRu: 'ЛЕДЯНАЯ ТЕНЬ', miniEn: 'FROST SHADE', bossRu: 'ЛЕДЯНОЙ ФАНТОМ', bossEn: 'ICE PHANTOM',
      wikiHash: '#worlds'
    },
    {
      id: 4, code: '05', start: 41, end: 50, count: 10, kind: 'main', col: '#f2b85c',
      ru: 'ПУСТЫННЫЕ РУИНЫ', en: 'DESERT RUINS',
      subRu: 'Уровни 41–50', subEn: 'Levels 41–50',
      miniRu: 'СТРАЖ ОБЕЛИСКА', miniEn: 'OBELISK WARDEN', bossRu: 'ПЕСЧАНЫЙ ТИТАН', bossEn: 'SAND TITAN',
      wikiHash: '#worlds'
    },
    {
      id: 5, code: '06', start: 51, end: 60, count: 10, kind: 'main', col: '#b870ff',
      ru: 'КОСМОСТАНЦИЯ', en: 'SPACE STATION',
      subRu: 'Уровни 51–60', subEn: 'Levels 51–60',
      miniRu: 'ОРБИТАЛЬНЫЙ ПЕРЕХВАТЧИК', miniEn: 'ORBIT INTERCEPTOR', bossRu: 'УЛЕЙ ДРОНОВ', bossEn: 'DRONE HIVE',
      wikiHash: '#worlds'
    },
    {
      id: 6, code: '07', start: 61, end: 70, count: 10, kind: 'main', col: '#28e080',
      ru: 'ТЁМНЫЙ ЛЕС', en: 'DARK FOREST',
      subRu: 'Уровни 61–70', subEn: 'Levels 61–70',
      miniRu: 'СУМРАЧНЫЙ ХИЩНИК', miniEn: 'UMBRA PROWLER', bossRu: 'ТЕНЕВОЙ ЖНЕЦ', bossEn: 'SHADOW REAPER',
      wikiHash: '#worlds'
    },
    {
      id: 7, code: '08', start: 71, end: 80, count: 10, kind: 'main', col: '#c8ff28',
      ru: 'ТОКСИЧНАЯ ЗОНА', en: 'TOXIC ZONE',
      subRu: 'Уровни 71–80', subEn: 'Levels 71–80',
      miniRu: 'ТОКСИЧНЫЙ КРУШИТЕЛЬ', miniEn: 'TOXIC CRUSHER', bossRu: 'КОРОЛЬ ШЛАМА', bossEn: 'SLUDGE KING',
      wikiHash: '#worlds'
    },
    {
      id: 8, code: '09', start: 81, end: 90, count: 10, kind: 'main', col: '#96a8ff',
      ru: 'ГРОЗОВЫЕ ВЕРШИНЫ', en: 'STORM PEAKS',
      subRu: 'Уровни 81–90', subEn: 'Levels 81–90',
      miniRu: 'ВОЛЬТ-ЧАСОВОЙ', miniEn: 'VOLT SENTINEL', bossRu: 'ШТОРМОВОЙ ТИТАН', bossEn: 'STORM TITAN',
      wikiHash: '#worlds'
    },
    {
      id: 9, code: '10', start: 91, end: 100, count: 10, kind: 'main', col: '#ff3b5c',
      ru: 'ФИНАЛЬНАЯ КРЕПОСТЬ', en: 'FINAL FORTRESS',
      subRu: 'Уровни 91–100', subEn: 'Levels 91–100',
      miniRu: 'АРБИТР NEXUM', miniEn: 'NEXUM ARBITER', bossRu: 'АРХОНТ', bossEn: 'ARCHON',
      wikiHash: '#worlds'
    },
    {
      id: 10, code: '11', start: 101, end: 110, count: 10, kind: 'secret', col: '#f066ff',
      ru: 'ПРИЗМА-АНОМАЛИЯ', en: 'PRISM ANOMALY',
      subRu: 'Секрет · 101–110', subEn: 'Secret · 101–110',
      miniRu: 'ЭХО ПРИЗМЫ', miniEn: 'PRISM ECHO', bossRu: 'ПРИЗМ. ПРИЗРАК', bossEn: 'PRISM WRAITH',
      wikiHash: '#worlds'
    },
    {
      id: 12, code: '∞', start: 0, end: 0, count: 0, kind: 'endless', col: '#a855f7',
      ru: 'ЧЁРНАЯ ДЫРА', en: 'BLACK HOLE',
      subRu: 'Бесконечный режим', subEn: 'Endless mode',
      miniRu: null, miniEn: null, bossRu: null, bossEn: null,
      wikiHash: '#modes'
    }
  ];

  var SVG_PATHS = {
    map: '<polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/><line x1="8" y1="2" x2="8" y2="18"/><line x1="16" y1="6" x2="16" y2="22"/>',
    star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26"/>',
    crystal: '<polygon points="12 2 20 12 12 22 4 12"/>',
    prism: '<polygon points="12 3 21 19 3 19 12 3"/>',
    trophy: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2z"/>',
    lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    check: '<polyline points="20 6 9 17 4 12"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    crown: '<path d="M2 18h20l-2-10-5 4-3-6-3 6-5-4-2 10z"/>',
    infinity: '<path d="M18.178 8c5.096 0 5.096 8 0 8-5.095 0-7.133-8-12.739-8-4.585 0-4.585 8 0 8 5.606 0 7.644-8 12.74-8z"/>',
    skull: '<circle cx="12" cy="10" r="6"/><path d="M9 16v3h6v-3"/>',
    play: '<polygon points="5 3 19 12 5 21 5 3"/>',
    info: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>',
    close: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
    flask: '<path d="M9 3h6"/><path d="M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3"/>',
    external: '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>'
  };

  function langNow() {
    try {
      var a = document.documentElement.getAttribute('data-site-lang');
      if (a === 'en' || a === 'ru') return a;
      var s = localStorage.getItem('bbSiteLang') || localStorage.getItem('pixsetSiteLang');
      if (s === 'en' || s === 'ru') return s;
    } catch (e) {}
    return 'ru';
  }

  function svgEl(name, size, cls) {
    var ns = 'http://www.w3.org/2000/svg';
    var s = document.createElementNS(ns, 'svg');
    s.setAttribute('viewBox', '0 0 24 24');
    s.setAttribute('width', String(size || 14));
    s.setAttribute('height', String(size || 14));
    s.setAttribute('fill', 'none');
    s.setAttribute('stroke', 'currentColor');
    s.setAttribute('stroke-width', '2');
    s.setAttribute('stroke-linecap', 'round');
    s.setAttribute('stroke-linejoin', 'round');
    s.setAttribute('aria-hidden', 'true');
    s.setAttribute('class', cls || 'bb-wm-ico');
    s.innerHTML = SVG_PATHS[name] || SVG_PATHS.map;
    return s;
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function readJson(storage, key) {
    try {
      var st = storage || (typeof localStorage !== 'undefined' ? localStorage : null);
      if (!st) return null;
      var raw = st.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function clampInt(v, min, max) {
    var n = Math.floor(Number(v) || 0);
    if (n < min) return min;
    if (n > max) return max;
    return n;
  }

  function parsePerLevelMode(adv, statsObj, rainbowObj, recordsObj, prologueFlag, mode) {
    var doneSet = Object.create(null);
    var doneArr = adv && Array.isArray(adv.done) ? adv.done : [];
    for (var i = 0; i < doneArr.length; i++) {
      var lv = clampInt(doneArr[i], 0, 200);
      if (lv >= 1 && lv <= 110) doneSet[lv] = true;
    }
    var starsObj = (adv && adv.stars && typeof adv.stars === 'object') ? adv.stars : {};
    var shardsObj = (adv && adv.shards && typeof adv.shards === 'object') ? adv.shards : {};
    var chObj = (adv && adv.challenges && typeof adv.challenges === 'object') ? adv.challenges : {};

    var uniqueShardPerLv = Object.create(null);
    if (statsObj && Array.isArray(statsObj.uniqueShards)) {
      for (var s = 0; s < statsObj.uniqueShards.length; s++) {
        var m = String(statsObj.uniqueShards[s] || '').match(/^(\d+):(\d+)$/);
        if (!m) continue;
        var slv = Number(m[1]), slot = Number(m[2]);
        if (slv < 1 || slv > 110 || slot < 0 || slot > 2) continue;
        if (!uniqueShardPerLv[slv]) uniqueShardPerLv[slv] = Object.create(null);
        uniqueShardPerLv[slv][slot] = true;
      }
    }

    var miniSet = Object.create(null);
    var bossSet = Object.create(null);
    if (statsObj && Array.isArray(statsObj.minibosses)) {
      for (var mi = 0; mi < statsObj.minibosses.length; mi++) miniSet[String(statsObj.minibosses[mi])] = true;
    }
    if (statsObj && Array.isArray(statsObj.bosses)) {
      for (var bi = 0; bi < statsObj.bosses.length; bi++) bossSet[String(statsObj.bosses[bi])] = true;
    }

    var mainClearedTotal = 0;
    for (var c = 1; c <= 100; c++) if (doneSet[c]) mainClearedTotal++;

    var rainbowTotal = 0;
    for (var rw = 0; rw < 10; rw++) if (rainbowObj && rainbowObj[rw]) rainbowTotal++;

    var bestInf = Math.max(0, clampInt(recordsObj && recordsObj.infiniteLevel, 0, 99999));
    var prologueCleared = !!prologueFlag || mainClearedTotal > 0;

    var sectors = [];
    for (var wi = 0; wi < WORLDS.length; wi++) {
      var w = WORLDS[wi];
      if (w.kind === 'prologue') {
        sectors.push({
          id: w.id, cleared: prologueCleared ? 1 : 0, total: 1,
          stars: 0, starsMax: 0, shards: 0, shardsMax: 0,
          medals: 0, medalsMax: 0, rainbow: false,
          miniDone: false, bossDone: false, unlocked: true,
          levels: [{ lv: 0, done: prologueCleared, stars: 0, shards: 0, medals: 0, noHit: false, allShards: false, speedrun: false }]
        });
        continue;
      }
      if (w.kind === 'endless') {
        sectors.push({
          id: w.id, cleared: bestInf, total: 0,
          stars: 0, starsMax: 0, shards: 0, shardsMax: 0,
          medals: 0, medalsMax: 0, rainbow: false,
          miniDone: false, bossDone: false, unlocked: mainClearedTotal >= 100 || bestInf > 0,
          bestInf: bestInf, levels: []
        });
        continue;
      }

      var cleared = 0, stars = 0, shards = 0, medals = 0;
      var levels = [];
      for (var n = w.start; n <= w.end; n++) {
        var isDone = !!doneSet[n];
        if (isDone) cleared++;
        var lStars = clampInt(starsObj[n], 0, 3);
        var setCnt = uniqueShardPerLv[n] ? Object.keys(uniqueShardPerLv[n]).length : 0;
        var lShards = mode === 'normal'
          ? Math.min(3, Math.max(setCnt, clampInt(shardsObj[n], 0, 3)))
          : clampInt(shardsObj[n], 0, 3);
        var ch = (chObj[n] && typeof chObj[n] === 'object') ? chObj[n] : {};
        var noHit = !!ch.noHit, allSh = !!ch.allShards, spd = !!ch.speedrun;
        var lMedals = (noHit ? 1 : 0) + (allSh ? 1 : 0) + (spd ? 1 : 0);
        stars += lStars;
        shards += lShards;
        medals += lMedals;
        levels.push({
          lv: n, done: isDone, stars: lStars, shards: lShards, medals: lMedals,
          noHit: noHit, allShards: allSh, speedrun: spd,
          isMini: (n % 10 === 5), isBoss: (n % 10 === 0)
        });
      }

      var miniLv = w.start + 4;
      var bossLv = w.end;
      var miniDone = !!doneSet[miniLv] || !!miniSet[String(w.id)] || (w.id === 10 && !!doneSet[105]);
      var bossDone = !!doneSet[bossLv] || !!bossSet[String(w.id)];
      var hasRainbow = w.kind === 'main' ? !!(rainbowObj && rainbowObj[w.id]) : false;
      var unlocked = true;
      if (w.kind === 'main' && w.id > 0) {
        var prevBoss = w.id * 10;
        unlocked = cleared > 0 || !!doneSet[prevBoss];
      } else if (w.kind === 'secret') {
        unlocked = rainbowTotal >= 10 || cleared > 0;
      }

      sectors.push({
        id: w.id, cleared: cleared, total: w.count,
        stars: stars, starsMax: w.count * 3,
        shards: shards, shardsMax: w.count * 3,
        medals: medals, medalsMax: w.count * 3,
        rainbow: hasRainbow,
        miniDone: miniDone, bossDone: bossDone,
        unlocked: unlocked, levels: levels
      });
    }
    return sectors;
  }

  function sumTotals(sectors, bestInf) {
    var mainLv = 0, prismLv = 0, stars = 0, shards = 0, rainbow = 0, medals = 0, bosses = 0, minis = 0;
    for (var i = 0; i < sectors.length; i++) {
      var s = sectors[i];
      if (s.id >= 0 && s.id <= 9) {
        mainLv += s.cleared;
        stars += s.stars;
        shards += s.shards;
        medals += s.medals;
        if (s.rainbow) rainbow++;
        if (s.bossDone) bosses++;
        if (s.miniDone) minis++;
      } else if (s.id === 10) {
        prismLv += s.cleared;
        if (s.bossDone) bosses++;
        if (s.miniDone) minis++;
      }
    }
    return {
      levels: mainLv, prismLevels: prismLv, stars: stars, shards: shards,
      rainbow: rainbow, medals: medals, bosses: bosses, minis: minis,
      bestInf: bestInf || 0
    };
  }

  function buildFromRemoteArray(arr, remoteStats) {
    var byId = Object.create(null);
    for (var i = 0; i < arr.length; i++) {
      var row = arr[i];
      if (row && typeof row.id === 'number') byId[row.id] = row;
    }
    var sectors = [];
    for (var wi = 0; wi < WORLDS.length; wi++) {
      var w = WORLDS[wi];
      var r = byId[w.id] || {};
      var total = w.kind === 'main' || w.kind === 'secret' ? 10 : (w.kind === 'prologue' ? 1 : 0);
      sectors.push({
        id: w.id,
        cleared: clampInt(r.cleared, 0, total || 99999),
        total: total,
        stars: clampInt(r.stars, 0, total * 3),
        starsMax: w.kind === 'main' || w.kind === 'secret' ? 30 : 0,
        shards: clampInt(r.shards, 0, total * 3),
        shardsMax: w.kind === 'main' || w.kind === 'secret' ? 30 : 0,
        medals: clampInt(r.medals, 0, total * 3),
        medalsMax: w.kind === 'main' || w.kind === 'secret' ? 30 : 0,
        rainbow: !!r.rainbow,
        miniDone: !!r.miniDone,
        bossDone: !!r.bossDone,
        unlocked: r.unlocked != null ? !!r.unlocked : (w.id === 11 || w.id === 0 || (r.cleared || 0) > 0),
        bestInf: w.kind === 'endless' ? clampInt(r.bestInf != null ? r.bestInf : (remoteStats && remoteStats.bestInf), 0, 99999) : 0,
        levels: Array.isArray(r.levels) ? r.levels : []
      });
    }
    return sectors;
  }

  function buildEstimatedFromScalars(remoteStats, hardcore) {
    var r = remoteStats && typeof remoteStats === 'object' ? remoteStats : {};
    var lvTotal = clampInt(hardcore ? r.hardcore : r.levels, 0, 100);
    var starsLeft = hardcore ? 0 : clampInt(r.stars, 0, 300);
    var shardsLeft = hardcore ? 0 : clampInt(r.crystals, 0, 300);
    var rainbowCount = clampInt(r.rainbow, 0, 10);
    var bossesCount = clampInt(hardcore ? r.bossesHard : r.bosses, 0, 10);
    var bestInf = clampInt(r.bestInf, 0, 99999);
    var prismEst = clampInt(r.prismLevels, 0, 10);
    var medalsTotal = clampInt(r.challenges, 0, 300);

    var sectors = [];
    for (var wi = 0; wi < WORLDS.length; wi++) {
      var w = WORLDS[wi];
      if (w.kind === 'prologue') {
        sectors.push({
          id: w.id, cleared: lvTotal > 0 ? 1 : 0, total: 1,
          stars: 0, starsMax: 0, shards: 0, shardsMax: 0,
          medals: 0, medalsMax: 0, rainbow: false, miniDone: false, bossDone: false,
          unlocked: true, levels: []
        });
      } else if (w.kind === 'endless') {
        sectors.push({
          id: w.id, cleared: bestInf, total: 0,
          stars: 0, starsMax: 0, shards: 0, shardsMax: 0,
          medals: 0, medalsMax: 0, rainbow: false, miniDone: false, bossDone: false,
          unlocked: lvTotal >= 100 || bestInf > 0, bestInf: bestInf, levels: []
        });
      } else if (w.kind === 'secret') {
        sectors.push({
          id: w.id, cleared: prismEst, total: 10,
          stars: 0, starsMax: 30, shards: 0, shardsMax: 30,
          medals: 0, medalsMax: 30, rainbow: false,
          miniDone: prismEst >= 5, bossDone: prismEst >= 10,
          unlocked: rainbowCount >= 10 || prismEst > 0, levels: []
        });
      } else {
        var c = Math.max(0, Math.min(10, lvTotal - w.id * 10));
        var s = Math.max(0, Math.min(c * 3, starsLeft));
        var sh = Math.max(0, Math.min(c * 3, shardsLeft));
        starsLeft -= s;
        shardsLeft -= sh;
        sectors.push({
          id: w.id, cleared: c, total: 10,
          stars: s, starsMax: 30, shards: sh, shardsMax: 30,
          medals: 0, medalsMax: 30,
          rainbow: false,
          miniDone: c >= 5, bossDone: w.id < bossesCount || c >= 10,
          unlocked: w.id === 0 || c > 0 || lvTotal >= w.id * 10, levels: []
        });
      }
    }
    return { sectors: sectors, rainbowTotal: rainbowCount, medalsTotal: medalsTotal };
  }

  function buildWorldProgress(storage, remoteStats) {
    var hasRemote = !!(remoteStats && typeof remoteStats === 'object');
    var hasRemoteDetail = hasRemote && Array.isArray(remoteStats.worlds) && remoteStats.worlds.length > 0;
    var hasRemoteHardDetail = hasRemote && Array.isArray(remoteStats.worldsH) && remoteStats.worldsH.length > 0;

    if (hasRemoteDetail) {
      var rNorm = buildFromRemoteArray(remoteStats.worlds, remoteStats);
      var rHard = hasRemoteHardDetail
        ? buildFromRemoteArray(remoteStats.worldsH, remoteStats)
        : buildEstimatedFromScalars(remoteStats, true).sectors;
      return {
        source: 'remote',
        estimated: false,
        normal: rNorm,
        hardcore: rHard,
        normalTotals: sumTotals(rNorm, clampInt(remoteStats.bestInf, 0, 99999)),
        hardcoreTotals: sumTotals(rHard, clampInt(remoteStats.bestInf, 0, 99999))
      };
    }

    if (hasRemote) {
      var estN = buildEstimatedFromScalars(remoteStats, false);
      var estH = buildEstimatedFromScalars(remoteStats, true);
      var nTot = sumTotals(estN.sectors, clampInt(remoteStats.bestInf, 0, 99999));
      nTot.rainbow = estN.rainbowTotal;
      nTot.medals = estN.medalsTotal;
      nTot.stars = clampInt(remoteStats.stars, 0, 300);
      nTot.shards = clampInt(remoteStats.crystals, 0, 300);
      nTot.levels = clampInt(remoteStats.levels, 0, 100);
      nTot.bosses = clampInt(remoteStats.bosses, 0, 10);
      var hTot = sumTotals(estH.sectors, clampInt(remoteStats.bestInf, 0, 99999));
      hTot.levels = clampInt(remoteStats.hardcore, 0, 100);
      hTot.bosses = clampInt(remoteStats.bossesHard, 0, 10);
      return {
        source: 'remote-summary',
        estimated: true,
        normal: estN.sectors,
        hardcore: estH.sectors,
        normalTotals: nTot,
        hardcoreTotals: hTot
      };
    }

    var adv = readJson(storage, 'bbAdv3') || {};
    var advH = readJson(storage, 'bbAdvH') || {};
    var stats = Object.assign({}, readJson(storage, 'bbStats') || {}, readJson(storage, 'bbAchStats') || {});
    var rainbow = readJson(storage, 'bbRainbow') || {};
    var records = readJson(storage, 'bbRecords') || {};
    var prologueFlag = false;
    try {
      var st = storage || (typeof localStorage !== 'undefined' ? localStorage : null);
      if (st) prologueFlag = !!st.getItem('bbPrologueDone');
    } catch (e) {}

    var lNorm = parsePerLevelMode(adv, stats, rainbow, records, prologueFlag, 'normal');
    var lHard = parsePerLevelMode(advH, stats, rainbow, records, prologueFlag, 'hardcore');
    var bestInf = clampInt(records.infiniteLevel, 0, 99999);
    return {
      source: 'local',
      estimated: false,
      normal: lNorm,
      hardcore: lHard,
      normalTotals: sumTotals(lNorm, bestInf),
      hardcoreTotals: sumTotals(lHard, bestInf)
    };
  }

  function buildSnapshotFields(storage) {
    var data = buildWorldProgress(storage, null);
    function pack(list) {
      return list.map(function (s) {
        return {
          id: s.id,
          cleared: s.cleared,
          stars: s.stars,
          shards: s.shards,
          medals: s.medals,
          rainbow: s.rainbow ? 1 : 0,
          miniDone: s.miniDone ? 1 : 0,
          bossDone: s.bossDone ? 1 : 0,
          unlocked: s.unlocked ? 1 : 0,
          bestInf: s.bestInf || 0
        };
      });
    }
    return { worlds: pack(data.normal), worldsH: pack(data.hardcore) };
  }

  function ensureStyles() {
    if (document.getElementById('bb-wm-style')) return;
    var css = [
      '.bb-wm-wrap{display:flex;flex-direction:column;gap:12px;width:100%;font-variant-numeric:tabular-nums}',
      '.bb-wm-top{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}',
      '.bb-wm-title{display:inline-flex;align-items:center;gap:8px;font-family:var(--pixel,var(--font-head,inherit));font-size:11px;letter-spacing:1px;color:var(--cyan,var(--y,#00e5ff))}',
      '.bb-wm-modes{display:inline-flex;border:1px solid var(--line,rgba(0,255,255,.25));border-radius:6px;overflow:hidden;background:var(--bg,#04040f)}',
      '.bb-wm-mbtn{border:0;background:transparent;color:var(--dim,var(--text-dim,#8aa));font-family:var(--mono,var(--font-mono,monospace));font-size:11px;padding:6px 11px;cursor:pointer;transition:background .15s,color .15s}',
      '.bb-wm-mbtn+.bb-wm-mbtn{border-left:1px solid var(--line,rgba(0,255,255,.2))}',
      '.bb-wm-mbtn.on{background:rgba(0,229,255,.16);color:var(--cyan,var(--y,#00e5ff));font-weight:700}',
      '.bb-wm-mbtn.hc.on{background:rgba(255,59,92,.2);color:#ff6b85}',
      '.bb-wm-summary{display:grid;grid-template-columns:repeat(auto-fit,minmax(122px,1fr));gap:8px}',
      '.bb-wm-kpi{display:flex;flex-direction:column;gap:4px;padding:9px 11px;border:1px solid var(--line,rgba(0,255,255,.2));border-radius:6px;background:var(--bg-2,var(--card,rgba(10,16,32,.75)))}',
      '.bb-wm-kpi-val{display:inline-flex;align-items:center;gap:6px;font-family:var(--mono,var(--font-mono,monospace));font-size:14px;font-weight:700;color:var(--text,#eef)}',
      '.bb-wm-kpi-val span.of{font-size:11px;font-weight:400;color:var(--dim,var(--text-dim,#8aa))}',
      '.bb-wm-kpi-lab{font-family:var(--mono,var(--font-mono,monospace));font-size:10px;letter-spacing:.7px;text-transform:uppercase;color:var(--dim,var(--text-dim,#8aa))}',
      '.bb-wm-note{display:flex;align-items:flex-start;gap:8px;padding:9px 12px;border-radius:6px;border:1px dashed var(--line,rgba(0,255,255,.28));background:rgba(0,229,255,.04);font-size:12px;line-height:1.45;color:var(--dim,var(--text-dim,#9ab))}',
      '.bb-wm-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(158px,1fr));gap:9px}',
      '.bb-wm-card{position:relative;display:flex;flex-direction:column;gap:6px;padding:10px 11px;border-radius:7px;border:1px solid var(--line,rgba(0,255,255,.2));background:var(--bg-2,var(--card,rgba(10,16,32,.78)));text-align:left;cursor:pointer;color:var(--text,#eef);transition:transform .16s ease,border-color .16s ease,background .16s ease;overflow:hidden}',
      '.bb-wm-card::before{content:"";position:absolute;left:0;top:0;right:0;height:2px;background:var(--wcol,#00e5ff);opacity:.85}',
      '.bb-wm-card:hover{transform:translateY(-2px);border-color:var(--wcol,#00e5ff)}',
      '.bb-wm-card.sel{border-color:var(--wcol,#00e5ff);background:var(--card,rgba(16,26,52,.95))}',
      '.bb-wm-card.locked{opacity:.66}',
      '.bb-wm-card.complete{border-color:var(--wcol,#00e5ff)}',
      '.bb-wm-head{display:flex;align-items:center;justify-content:space-between;gap:6px}',
      '.bb-wm-code{font-family:var(--mono,var(--font-mono,monospace));font-size:10px;font-weight:700;padding:2px 6px;border-radius:3px;border:1px solid var(--wcol,#00e5ff);color:var(--wcol,#00e5ff)}',
      '.bb-wm-state{display:inline-flex;align-items:center;gap:4px;font-family:var(--mono,var(--font-mono,monospace));font-size:11px;color:var(--dim,var(--text-dim,#8aa))}',
      '.bb-wm-card.complete .bb-wm-state{color:var(--wcol,#00e5ff)}',
      '.bb-wm-name{font-family:var(--mono,var(--font-mono,monospace));font-size:11.5px;font-weight:700;line-height:1.25;color:var(--text,#fff);overflow-wrap:anywhere}',
      '.bb-wm-bar{height:4px;width:100%;border-radius:2px;background:var(--bg,#04040f);overflow:hidden;border:1px solid rgba(255,255,255,.06)}',
      '.bb-wm-bar>i{display:block;height:100%;background:var(--wcol,#00e5ff);transition:width .24s ease}',
      '.bb-wm-stats{display:flex;align-items:center;flex-wrap:wrap;gap:6px 8px;font-family:var(--mono,var(--font-mono,monospace));font-size:10.5px;color:var(--dim,var(--text-dim,#9ab))}',
      '.bb-wm-stat{display:inline-flex;align-items:center;gap:3px}',
      '.bb-wm-stat.got{color:var(--wcol,#00e5ff)}',
      '.bb-wm-stat.rb.got{color:#f066ff}',
      '.bb-wm-detail{border:1px solid var(--wcol,#00e5ff);border-radius:8px;padding:13px 15px;background:var(--card,rgba(10,16,32,.9));display:flex;flex-direction:column;gap:10px}',
      '.bb-wm-dhead{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;flex-wrap:wrap}',
      '.bb-wm-dtitle{font-family:var(--pixel,var(--font-head,inherit));font-size:11px;color:var(--wcol,#00e5ff);line-height:1.35}',
      '.bb-wm-dsub{font-family:var(--mono,var(--font-mono,monospace));font-size:11.5px;color:var(--dim,var(--text-dim,#9ab));margin-top:3px}',
      '.bb-wm-dclose{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:5px;border:1px solid var(--line,rgba(255,255,255,.2));background:transparent;color:var(--dim,var(--text-dim,#9ab));cursor:pointer}',
      '.bb-wm-dclose:hover{border-color:var(--wcol,#00e5ff);color:#fff}',
      '.bb-wm-dmeta{display:flex;flex-wrap:wrap;gap:8px 14px;font-family:var(--mono,var(--font-mono,monospace));font-size:11.5px;color:var(--text,#dfe)}',
      '.bb-wm-ditem{display:inline-flex;align-items:center;gap:5px}',
      '.bb-wm-nodes{display:grid;grid-template-columns:repeat(auto-fill,minmax(78px,1fr));gap:6px}',
      '.bb-wm-node{display:flex;flex-direction:column;gap:3px;padding:6px 7px;border-radius:5px;border:1px solid var(--line,rgba(255,255,255,.12));background:var(--bg,#04040f);font-family:var(--mono,var(--font-mono,monospace));font-size:10.5px;color:var(--dim,var(--text-dim,#8aa))}',
      '.bb-wm-node.done{border-color:var(--wcol,#00e5ff);color:var(--text,#fff)}',
      '.bb-wm-node.boss{border-style:dashed}',
      '.bb-wm-node.done.boss{border-style:solid}',
      '.bb-wm-node-top{display:flex;align-items:center;justify-content:space-between;gap:4px;font-weight:700}',
      '.bb-wm-node-sub{display:flex;align-items:center;gap:5px;font-size:10px;opacity:.9}',
      '.bb-wm-dlink{display:inline-flex;align-items:center;gap:6px;align-self:flex-start;font-family:var(--mono,var(--font-mono,monospace));font-size:11.5px;color:var(--wcol,#00e5ff);text-decoration:none;border-bottom:1px dashed var(--wcol,#00e5ff);padding-bottom:1px}',
      '.bb-wm-dlink:hover{color:#fff;border-color:#fff}',
      '@media (max-width:520px){.bb-wm-grid{grid-template-columns:repeat(auto-fill,minmax(138px,1fr))}.bb-wm-nodes{grid-template-columns:repeat(auto-fill,minmax(68px,1fr))}}'
    ].join('\n');
    var st = document.createElement('style');
    st.id = 'bb-wm-style';
    st.textContent = css;
    document.head.appendChild(st);
  }

  function mount(host, opts) {
    if (!host) return null;
    ensureStyles();
    opts = opts || {};
    var state = {
      mode: opts.mode === 'hardcore' ? 'hardcore' : 'normal',
      selectedId: null
    };
    var data = buildWorldProgress(opts.storage, opts.remoteStats);

    function render() {
      var en = langNow() === 'en';
      var t = function (ru, enS) { return en ? enS : ru; };
      var sectors = state.mode === 'hardcore' ? data.hardcore : data.normal;
      var totals = state.mode === 'hardcore' ? data.hardcoreTotals : data.normalTotals;

      host.innerHTML = '';
      var wrap = el('div', 'bb-wm-wrap');

      // Header + Normal/Hardcore toggle
      var top = el('div', 'bb-wm-top');
      var title = el('div', 'bb-wm-title');
      title.appendChild(svgEl('map', 15));
      title.appendChild(el('span', '', t('КАРТА МИРОВ И КОЛЛЕКЦИЙ', 'WORLD MAP & COLLECTIONS')));
      top.appendChild(title);

      var modes = el('div', 'bb-wm-modes');
      var bNorm = el('button', 'bb-wm-mbtn' + (state.mode === 'normal' ? ' on' : ''), t('Обычный', 'Normal'));
      bNorm.type = 'button';
      bNorm.setAttribute('aria-pressed', state.mode === 'normal' ? 'true' : 'false');
      bNorm.onclick = function () { state.mode = 'normal'; render(); };
      var bHard = el('button', 'bb-wm-mbtn hc' + (state.mode === 'hardcore' ? ' on' : ''), t('Хардкор', 'Hardcore'));
      bHard.type = 'button';
      bHard.setAttribute('aria-pressed', state.mode === 'hardcore' ? 'true' : 'false');
      bHard.onclick = function () { state.mode = 'hardcore'; render(); };
      modes.appendChild(bNorm);
      modes.appendChild(bHard);
      top.appendChild(modes);
      wrap.appendChild(top);

      // Aggregate KPI strip
      var sum = el('div', 'bb-wm-summary');
      var kpis = [
        { icon: 'map', val: totals.levels, max: 100, col: '#00e5ff', ru: 'Уровней (1–100)', en: 'Levels (1–100)' },
        { icon: 'star', val: totals.stars, max: 300, col: '#ffd700', ru: 'Звёзд', en: 'Stars' },
        { icon: 'crystal', val: totals.shards, max: 300, col: '#38e8ff', ru: 'Кристаллов данных', en: 'Data shards' },
        { icon: 'prism', val: data.normalTotals.rainbow, max: 10, col: '#f066ff', ru: 'Радужных осколков', en: 'Rainbow shards' },
        { icon: 'trophy', val: totals.medals, max: 300, col: '#4affa0', ru: 'Медалей испытаний', en: 'Challenge medals' },
        { icon: 'infinity', val: totals.bestInf, max: 0, col: '#a855f7', ru: 'Чёрная дыра (ур.)', en: 'Black Hole (lv.)' }
      ];
      for (var ki = 0; ki < kpis.length; ki++) {
        var k = kpis[ki];
        var kEl = el('div', 'bb-wm-kpi');
        var kv = el('div', 'bb-wm-kpi-val');
        var ic = svgEl(k.icon, 14);
        ic.style.color = k.col;
        kv.appendChild(ic);
        kv.appendChild(el('span', '', String(k.val)));
        if (k.max > 0) kv.appendChild(el('span', 'of', '/ ' + k.max));
        kEl.appendChild(kv);
        kEl.appendChild(el('div', 'bb-wm-kpi-lab', t(k.ru, k.en)));
        sum.appendChild(kEl);
      }
      wrap.appendChild(sum);

      if (data.estimated) {
        var note = el('div', 'bb-wm-note');
        note.appendChild(svgEl('info', 15));
        note.appendChild(el('span', '', t(
          'В этом профиле опубликованы только общие суммы — точная разбивка по каждому миру появится после повторной публикации прогресса из обновлённого кабинета или игры.',
          'This profile only contains summary totals — exact per-world breakdown appears once progress is published again from the updated profile or game.'
        )));
        wrap.appendChild(note);
      }

      // World grid
      var grid = el('div', 'bb-wm-grid');
      for (var wi = 0; wi < WORLDS.length; wi++) {
        (function (w, sec) {
          var isComplete = w.kind === 'endless' ? (sec.bestInf > 0) : (sec.total > 0 && sec.cleared >= sec.total);
          var btn = el('button', 'bb-wm-card'
            + (sec.unlocked ? '' : ' locked')
            + (isComplete ? ' complete' : '')
            + (state.selectedId === w.id ? ' sel' : ''));
          btn.type = 'button';
          btn.style.setProperty('--wcol', w.col);
          btn.setAttribute('aria-pressed', state.selectedId === w.id ? 'true' : 'false');
          btn.dataset.worldId = String(w.id);

          var head = el('div', 'bb-wm-head');
          head.appendChild(el('span', 'bb-wm-code', w.code));
          var st = el('span', 'bb-wm-state');
          if (!sec.unlocked) {
            st.appendChild(svgEl('lock', 12));
          } else if (w.kind === 'endless') {
            st.appendChild(svgEl('infinity', 13));
            st.appendChild(el('span', '', sec.bestInf > 0 ? String(sec.bestInf) : '0'));
          } else if (isComplete) {
            st.appendChild(svgEl('check', 12));
            st.appendChild(el('span', '', sec.cleared + '/' + sec.total));
          } else {
            st.appendChild(el('span', '', sec.cleared + '/' + sec.total));
          }
          head.appendChild(st);
          btn.appendChild(head);

          btn.appendChild(el('div', 'bb-wm-name', en ? w.en : w.ru));

          if (w.kind !== 'endless') {
            var bar = el('div', 'bb-wm-bar');
            var fill = el('i');
            var pct = sec.total > 0 ? Math.min(100, Math.round(sec.cleared / sec.total * 100)) : 0;
            fill.style.width = pct + '%';
            bar.appendChild(fill);
            btn.appendChild(bar);
          }

          var stats = el('div', 'bb-wm-stats');
          if (w.kind === 'main' || w.kind === 'secret') {
            var sStar = el('span', 'bb-wm-stat' + (sec.stars >= sec.starsMax ? ' got' : ''));
            sStar.appendChild(svgEl('star', 11));
            sStar.appendChild(el('span', '', sec.stars + '/' + sec.starsMax));
            stats.appendChild(sStar);

            var sSh = el('span', 'bb-wm-stat' + (sec.shards >= sec.shardsMax ? ' got' : ''));
            sSh.appendChild(svgEl('crystal', 11));
            sSh.appendChild(el('span', '', sec.shards + '/' + sec.shardsMax));
            stats.appendChild(sSh);

            if (w.kind === 'main') {
              var sRb = el('span', 'bb-wm-stat rb' + (sec.rainbow ? ' got' : ''));
              sRb.appendChild(svgEl('prism', 11));
              sRb.appendChild(el('span', '', sec.rainbow ? '1/1' : '0/1'));
              stats.appendChild(sRb);
            }

            if (sec.medals > 0 || !data.estimated) {
              var sMed = el('span', 'bb-wm-stat' + (sec.medals >= sec.medalsMax ? ' got' : ''));
              sMed.appendChild(svgEl('trophy', 11));
              sMed.appendChild(el('span', '', sec.medals + '/' + sec.medalsMax));
              stats.appendChild(sMed);
            }
          } else if (w.kind === 'prologue') {
            var sp = el('span', 'bb-wm-stat' + (sec.cleared ? ' got' : ''));
            sp.appendChild(svgEl('flask', 11));
            sp.appendChild(el('span', '', sec.cleared ? t('Пройден', 'Cleared') : t('Не пройден', 'Not cleared')));
            stats.appendChild(sp);
          } else {
            var se = el('span', 'bb-wm-stat' + (sec.bestInf > 0 ? ' got' : ''));
            se.appendChild(svgEl('crown', 11));
            se.appendChild(el('span', '', sec.unlocked
              ? t('Рекорд: ' + sec.bestInf, 'Best: ' + sec.bestInf)
              : t('Откроется после 100 ур.', 'Unlocks after lv. 100')));
            stats.appendChild(se);
          }
          btn.appendChild(stats);

          btn.onclick = function () {
            state.selectedId = state.selectedId === w.id ? null : w.id;
            render();
          };
          grid.appendChild(btn);
        })(WORLDS[wi], sectors[wi]);
      }
      wrap.appendChild(grid);

      // Detail panel for selected world
      if (state.selectedId != null) {
        var selW = null, selSec = null;
        for (var j = 0; j < WORLDS.length; j++) {
          if (WORLDS[j].id === state.selectedId) { selW = WORLDS[j]; selSec = sectors[j]; break; }
        }
        if (selW && selSec) {
          var det = el('div', 'bb-wm-detail');
          det.style.setProperty('--wcol', selW.col);

          var dh = el('div', 'bb-wm-dhead');
          var dleft = el('div');
          dleft.appendChild(el('div', 'bb-wm-dtitle', selW.code + ' · ' + (en ? selW.en : selW.ru)));
          dleft.appendChild(el('div', 'bb-wm-dsub', en ? selW.subEn : selW.subRu));
          dh.appendChild(dleft);

          var closeBtn = el('button', 'bb-wm-dclose');
          closeBtn.type = 'button';
          closeBtn.setAttribute('aria-label', t('Закрыть', 'Close'));
          closeBtn.appendChild(svgEl('close', 14));
          closeBtn.onclick = function () { state.selectedId = null; render(); };
          dh.appendChild(closeBtn);
          det.appendChild(dh);

          var meta = el('div', 'bb-wm-dmeta');
          if (selW.kind === 'main' || selW.kind === 'secret') {
            var mMini = el('span', 'bb-wm-ditem');
            mMini.appendChild(svgEl('shield', 13));
            mMini.appendChild(el('span', '', t('Мини-босс: ', 'Mini-boss: ') + (en ? selW.miniEn : selW.miniRu) + (selSec.miniDone ? t(' (побеждён)', ' (defeated)') : '')));
            meta.appendChild(mMini);

            var mBoss = el('span', 'bb-wm-ditem');
            mBoss.appendChild(svgEl('skull', 13));
            mBoss.appendChild(el('span', '', t('Босс: ', 'Boss: ') + (en ? selW.bossEn : selW.bossRu) + (selSec.bossDone ? t(' (побеждён)', ' (defeated)') : '')));
            meta.appendChild(mBoss);

            var mMed = el('span', 'bb-wm-ditem');
            mMed.appendChild(svgEl('trophy', 13));
            mMed.appendChild(el('span', '', t('Медали: ', 'Medals: ') + selSec.medals + '/' + selSec.medalsMax));
            meta.appendChild(mMed);
          } else if (selW.kind === 'prologue') {
            var mP = el('span', 'bb-wm-ditem');
            mP.appendChild(svgEl('play', 13));
            mP.appendChild(el('span', '', selSec.cleared ? t('Пролог завершён', 'Prologue completed') : t('Вводный обучающий сектор', 'Introductory training sector')));
            meta.appendChild(mP);
          } else {
            var mE = el('span', 'bb-wm-ditem');
            mE.appendChild(svgEl('infinity', 13));
            mE.appendChild(el('span', '', selSec.unlocked
              ? t('3 режима генерации, лучший достигнутый уровень: ' + selSec.bestInf, '3 generation modes, best level reached: ' + selSec.bestInf)
              : t('Пройдите все 100 уровней кампании, чтобы пробудить Чёрную дыру.', 'Clear all 100 campaign levels to awaken the Black Hole.')));
            meta.appendChild(mE);
          }
          det.appendChild(meta);

          if (selSec.levels && selSec.levels.length > 0 && selW.kind !== 'prologue') {
            var nodes = el('div', 'bb-wm-nodes');
            for (var li = 0; li < selSec.levels.length; li++) {
              var lv = selSec.levels[li];
              var nd = el('div', 'bb-wm-node' + (lv.done ? ' done' : '') + (lv.isBoss || lv.isMini ? ' boss' : ''));
              var nt = el('div', 'bb-wm-node-top');
              nt.appendChild(el('span', '', String(lv.lv)));
              if (lv.isBoss) nt.appendChild(svgEl('skull', 11));
              else if (lv.isMini) nt.appendChild(svgEl('shield', 11));
              else if (lv.done) nt.appendChild(svgEl('check', 11));
              nd.appendChild(nt);

              var ns = el('div', 'bb-wm-node-sub');
              var spS = el('span', 'bb-wm-stat');
              spS.appendChild(svgEl('star', 9));
              spS.appendChild(el('span', '', String(lv.stars || 0)));
              ns.appendChild(spS);
              var spC = el('span', 'bb-wm-stat');
              spC.appendChild(svgEl('crystal', 9));
              spC.appendChild(el('span', '', String(lv.shards || 0)));
              ns.appendChild(spC);
              nd.appendChild(ns);
              nodes.appendChild(nd);
            }
            det.appendChild(nodes);
          }

          var link = el('a', 'bb-wm-dlink');
          link.href = '/byte-blaster/wiki/' + selW.wikiHash;
          link.appendChild(svgEl('external', 12));
          link.appendChild(el('span', '', t('Открыть в Базе знаний', 'Open in Knowledge Base')));
          det.appendChild(link);

          wrap.appendChild(det);
        }
      }

      host.appendChild(wrap);
    }

    var onLang = function () { render(); };
    document.addEventListener('pixset:lang', onLang);
    document.addEventListener('bb:lang', onLang);
    render();

    return {
      refresh: function (nextOpts) {
        if (nextOpts && Object.prototype.hasOwnProperty.call(nextOpts, 'remoteStats')) {
          opts.remoteStats = nextOpts.remoteStats;
        }
        data = buildWorldProgress(opts.storage, opts.remoteStats);
        render();
      },
      unmount: function () {
        document.removeEventListener('pixset:lang', onLang);
        document.removeEventListener('bb:lang', onLang);
        host.innerHTML = '';
      }
    };
  }

  root.ByteBlasterWorlds = {
    WORLDS: WORLDS,
    buildWorldProgress: buildWorldProgress,
    buildSnapshotFields: buildSnapshotFields,
    mount: mount
  };
})(typeof window !== 'undefined' ? window : globalThis);
