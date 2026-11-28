/**
 * HEARTHHOLD — Официальный скрипт сайта Pixset Studio.
 * Управляет языками (RU/EN), мобильным меню, аккаунтом студии и аудиоплеером.
 */

(function () {
  // ── Инициализация языка (RU/EN) ──────────────────────────────────────────
  function initLang() {
    let lang = 'ru';
    try {
      lang =
        localStorage.getItem('pixsetSiteLang') ||
        localStorage.getItem('hhSiteLang');
      if (lang !== 'ru' && lang !== 'en') {
        const browser =
          (navigator.languages && navigator.languages[0]) ||
          navigator.language ||
          'ru';
        lang = /^(ru|uk|be|kk|ky|uz|tg|tk|az|hy)/i.test(browser) ? 'ru' : 'en';
      }
    } catch (e) {
      lang = 'ru';
    }

    setLang(lang);

    document.querySelectorAll('.langsw button').forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetLang = btn.getAttribute('data-lang');
        if (targetLang) setLang(targetLang);
      });
    });
  }

  function setLang(lang) {
    document.documentElement.setAttribute('data-site-lang', lang);
    document.documentElement.setAttribute('lang', lang);
    try {
      localStorage.setItem('pixsetSiteLang', lang);
      localStorage.setItem('hhSiteLang', lang);
    } catch (e) {}

    document.querySelectorAll('.langsw button').forEach((b) => {
      const isTarget = b.getAttribute('data-lang') === lang;
      b.setAttribute('aria-pressed', isTarget ? 'true' : 'false');
    });
  }

  // ── Мобильное бургер-меню ────────────────────────────────────────────────
  function initBurger() {
    const burger = document.getElementById('burger');
    const mobileNav = document.getElementById('mobileNav');
    if (burger && mobileNav) {
      burger.addEventListener('click', () => {
        mobileNav.classList.toggle('open');
      });
      // Закрытие при клике по ссылке
      mobileNav.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => {
          mobileNav.classList.remove('open');
        });
      });
    }
  }

  // ── Интеграция аккаунта Pixset Studio ────────────────────────────────────
  function initAccount() {
    let account = null;
    try {
      const raw =
        localStorage.getItem('pixsetAccount') ||
        localStorage.getItem('pixsetMe') ||
        localStorage.getItem('pixset_user');
      if (raw) account = JSON.parse(raw);
    } catch (e) {}

    const accLabels = document.querySelectorAll('[data-account-name]');
    accLabels.forEach((el) => {
      if (account && account.name) {
        el.textContent = account.name;
      }
    });
  }

  // ── Аудиоплеер для страницы Музыки ───────────────────────────────────────
  function initMusicPlayer() {
    const playerContainer = document.getElementById('musicApp');
    if (!playerContainer) return;

    const tracks = [
      { id: 'hearth_ballad', titleRu: 'Баллада очага', titleEn: 'Hearth Ballad', file: 'hearth_ballad.mp3', dur: '1:00' },
      { id: 'forest_rain', titleRu: 'Лесной дождь', titleEn: 'Forest Rain', file: 'forest_rain.mp3', dur: '1:00' },
      { id: 'nordic_fjord', titleRu: 'Северный фьорд', titleEn: 'Nordic Fjord', file: 'nordic_fjord.mp3', dur: '1:00' },
      { id: 'morning_meadow', titleRu: 'Утренний луг', titleEn: 'Morning Meadow', file: 'morning_meadow.mp3', dur: '1:00' },
      { id: 'lute_tavern', titleRu: 'Деревенская лютня', titleEn: 'Village Lute', file: 'lute_tavern.mp3', dur: '1:00' },
      { id: 'harvest_kalimba', titleRu: 'Осенний урожай', titleEn: 'Autumn Kalimba', file: 'harvest_kalimba.mp3', dur: '1:00' },
      { id: 'winter_cathedral', titleRu: 'Зимний собор', titleEn: 'Winter Cathedral', file: 'winter_cathedral.mp3', dur: '1:00' },
      { id: 'spring_brook', titleRu: 'Весенняя капель', titleEn: 'Spring Awakening', file: 'spring_brook.mp3', dur: '1:00' },
      { id: 'ancestral_chronicle', titleRu: 'Летопись предков', titleEn: 'Ancestral Chronicle', file: 'ancestral_chronicle.mp3', dur: '1:00' },
      { id: 'starlight_celesta', titleRu: 'Звёздная челеста', titleEn: 'Starlight Celesta', file: 'starlight_celesta.mp3', dur: '1:00' }
    ];

    let currentAudio = null;
    let currentIdx = -1;
    let isPlaying = false;

    const listEl = document.getElementById('trackList');
    const playBtn = document.getElementById('masterPlayBtn');
    const nowPlayingEl = document.getElementById('nowPlayingTitle');
    const seekSlider = document.getElementById('seekSlider');
    const volumeSlider = document.getElementById('volSlider');

    if (!listEl) return;

    function renderTracks() {
      listEl.innerHTML = '';
      tracks.forEach((tr, idx) => {
        const row = document.createElement('div');
        row.className = 'track-row' + (idx === currentIdx && isPlaying ? ' playing' : '');
        row.innerHTML = `
          <div class="track-num">${idx + 1 < 10 ? '0' + (idx + 1) : idx + 1}</div>
          <div class="track-info">
            <b><span data-l="ru">${tr.titleRu}</span><span data-l="en">${tr.titleEn}</span></b>
            <span>Hearthhold OST · Pixset Studio</span>
          </div>
          <div class="track-dur">${tr.dur}</div>
          <button class="track-btn">${idx === currentIdx && isPlaying ? '❚❚' : '▶'}</button>
        `;
        row.addEventListener('click', () => {
          if (currentIdx === idx) {
            togglePlay();
          } else {
            playTrack(idx);
          }
        });
        listEl.appendChild(row);
      });
    }

    function playTrack(idx) {
      if (currentAudio) {
        currentAudio.pause();
        currentAudio = null;
      }
      currentIdx = idx;
      const tr = tracks[idx];
      // Путь к аудиофайлу
      const audioPath = `../assets/audio/${tr.file}`;
      currentAudio = new Audio(audioPath);
      currentAudio.volume = volumeSlider ? parseFloat(volumeSlider.value) : 0.8;

      currentAudio.addEventListener('timeupdate', () => {
        if (seekSlider && currentAudio.duration) {
          seekSlider.value = (currentAudio.currentTime / currentAudio.duration) * 100;
        }
      });

      currentAudio.addEventListener('ended', () => {
        playTrack((currentIdx + 1) % tracks.length);
      });

      currentAudio
        .play()
        .then(() => {
          isPlaying = true;
          updateUI();
        })
        .catch((err) => {
          console.warn('Audio autoplay blocked or failed:', err);
          isPlaying = false;
          updateUI();
        });
    }

    function togglePlay() {
      if (!currentAudio) {
        playTrack(0);
        return;
      }
      if (isPlaying) {
        currentAudio.pause();
        isPlaying = false;
        updateUI();
      } else {
        const playPromise = currentAudio.play();
        if (playPromise && typeof playPromise.then === 'function') {
          playPromise
            .then(() => {
              isPlaying = true;
              updateUI();
            })
            .catch((err) => {
              console.warn('Audio playback failed:', err);
              isPlaying = false;
              updateUI();
            });
        } else {
          isPlaying = !currentAudio.paused;
          updateUI();
        }
      }
    }

    function updateUI() {
      if (playBtn) playBtn.textContent = isPlaying ? '❚❚ ПАУЗА' : '▶ ВОСПРОИЗВЕСТИ';
      if (nowPlayingEl && currentIdx >= 0) {
        const tr = tracks[currentIdx];
        nowPlayingEl.innerHTML = `<span data-l="ru">Сейчас играет: <b>${tr.titleRu}</b></span><span data-l="en">Now playing: <b>${tr.titleEn}</b></span>`;
      }
      renderTracks();
    }

    if (playBtn) playBtn.addEventListener('click', togglePlay);

    if (seekSlider) {
      seekSlider.addEventListener('input', () => {
        if (currentAudio && currentAudio.duration) {
          currentAudio.currentTime = (seekSlider.value / 100) * currentAudio.duration;
        }
      });
    }

    if (volumeSlider) {
      volumeSlider.addEventListener('input', () => {
        if (currentAudio) currentAudio.volume = parseFloat(volumeSlider.value);
      });
    }

    renderTracks();
  }

  // ── Запуск при загрузке DOM ──────────────────────────────────────────────
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      initLang();
      initBurger();
      initAccount();
      initMusicPlayer();
    });
  } else {
    initLang();
    initBurger();
    initAccount();
    initMusicPlayer();
  }
})();
