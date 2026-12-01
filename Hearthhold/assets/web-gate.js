/* HEARTHHOLD — Shared Web-Gate & Release helper for static Site pages.
   Mirrors Byte Blaster's app_config gate pattern (key: hh_web_open). */
(function () {
  'use strict';

  var SUPABASE_URL = 'https://zyjhvuhovimorpokiwty.supabase.co';
  var SUPABASE_ANON = 'sb_publishable_1bj04J3qsO1EqsKPQeSbmg_cBDEtreK';
  var GATE_KEY = 'hh_web_open';

  function isNativeShell() {
    try {
      if (typeof window === 'undefined') return false;
      if (window.desktop && window.desktop.isDesktop) return true;
      if (window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform()) {
        return true;
      }
      if (!/^https?:$/i.test(window.location.protocol)) return true;
    } catch (e) {}
    return false;
  }

  function isClosedVal(val) {
    var s = String(val == null ? '' : val).trim().toLowerCase();
    return s === '0' || s === 'false' || s === 'closed' || s === 'off';
  }

  function queryOverride() {
    try {
      var p = new URLSearchParams(window.location.search).get('hhGate');
      if (!p) return null;
      if (p === 'closed' || p === '0' || p === 'false') return false;
      if (p === 'open' || p === '1' || p === 'true') return true;
    } catch (e) {}
    return null;
  }

  function checkWebGate(timeoutMs) {
    if (isNativeShell()) return Promise.resolve(true);
    var ov = queryOverride();
    if (ov !== null) return Promise.resolve(ov);
    if (typeof fetch !== 'function') return Promise.resolve(true);

    var ctrl = typeof AbortController === 'function' ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { try { ctrl.abort(); } catch (e) {} }, timeoutMs || 3500) : null;

    return fetch(
      SUPABASE_URL + '/rest/v1/app_config?key=eq.' + GATE_KEY + '&select=value',
      {
        headers: { apikey: SUPABASE_ANON, Accept: 'application/json' },
        cache: 'no-store',
        signal: ctrl ? ctrl.signal : undefined
      }
    )
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(function (rows) {
        if (timer) clearTimeout(timer);
        if (!Array.isArray(rows) || !rows.length) return true;
        return !isClosedVal(rows[0] && rows[0].value);
      })
      .catch(function () {
        if (timer) clearTimeout(timer);
        return true;
      });
  }

  function guardWebPlay(redirectUrl) {
    return checkWebGate().then(function (open) {
      if (!open) {
        window.location.replace(redirectUrl || '../?gate=closed');
      }
      return open;
    });
  }

  window.HearthholdGate = {
    checkWebGate: checkWebGate,
    guardWebPlay: guardWebPlay,
    isNativeShell: isNativeShell
  };
})();
