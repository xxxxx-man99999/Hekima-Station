const cfg = window.HIKMA_CONFIG || {};

document.getElementById('year').textContent = new Date().getFullYear();
const subtitle = document.getElementById('player-subtitle');
if (subtitle) subtitle.textContent = cfg.stationTagline || 'مساحة للصوت والمعنى';

/* ---------- HIKMA custom player ----------
   يعمل فقط عند وجود streamUrl في config.js.
   بدونه يبقى مشغّل Caster.fm المضمّن يعمل كما هو. */
(function () {
  const box = document.getElementById('hk-player');
  const fallback = document.getElementById('caster-fallback');
  const url = (cfg.streamUrl || '').trim();
  if (!box || !url) return;

  // استبدال مشغل Caster بالمشغل الجديد (قبل تحميل embed.js)
  if (fallback) fallback.remove();
  box.hidden = false;
  box.closest('.player-card').classList.add('has-custom');

  const audio = document.getElementById('hk-audio');
  const btn = document.getElementById('hk-play');
  const stateEl = document.getElementById('hk-state');
  const subEl = document.getElementById('hk-sub');
  const range = document.getElementById('hk-range');
  const mute = document.getElementById('hk-mute');
  const heroStatus = document.getElementById('hero-status');
  if (cfg.nowPlaying && cfg.nowPlaying !== 'إذاعة حِكمة') subEl.textContent = cfg.nowPlaying;

  const labels = {
    idle: 'جاهز للتشغيل', loading: 'جارٍ الاتصال بالبث…',
    playing: 'يُبث الآن • مباشر', error: 'تعذّر الاتصال بالبث — حاول مرة أخرى'
  };
  function setState(s) {
    box.classList.remove('is-playing', 'is-loading', 'is-error');
    if (s === 'playing') box.classList.add('is-playing');
    if (s === 'loading') box.classList.add('is-loading');
    if (s === 'error') box.classList.add('is-error');
    stateEl.textContent = labels[s];
    btn.setAttribute('aria-label', s === 'playing' || s === 'loading' ? 'إيقاف' : 'تشغيل');
    if (heroStatus) heroStatus.textContent = s === 'playing' ? 'يُبث الآن • مباشر' : 'بث مباشر • اضغط تشغيل للاستماع';
  }

  function start() {
    setState('loading');
    audio.src = url + (url.includes('?') ? '&' : '?') + 't=' + Date.now(); // دائمًا من نقطة البث الحالية
    audio.play().catch(() => setState('error'));
  }
  function stop() {
    audio.pause();
    audio.removeAttribute('src');
    audio.load(); // يقطع الاتصال بالبث بدل ترك التحميل شغالًا
    setState('idle');
  }
  btn.addEventListener('click', () => (audio.paused ? start() : stop()));
  audio.addEventListener('playing', () => setState('playing'));
  audio.addEventListener('waiting', () => { if (!audio.paused) setState('loading'); });
  audio.addEventListener('error', () => { if (audio.getAttribute('src')) setState('error'); });

  function paintVol() {
    range.style.setProperty('--v', range.value + '%');
    audio.volume = range.value / 100;
    box.classList.toggle('is-muted', audio.muted || audio.volume === 0);
  }
  range.addEventListener('input', () => { audio.muted = false; paintVol(); });
  mute.addEventListener('click', () => { audio.muted = !audio.muted; paintVol(); });
  paintVol();

  if ('mediaSession' in navigator) {
    navigator.mediaSession.metadata = new MediaMetadata({
      title: cfg.nowPlaying || 'إذاعة حِكمة', artist: cfg.stationName || 'حِكمة',
      artwork: [{ src: 'assets/hikma-logo.png', sizes: '512x512', type: 'image/png' }]
    });
    navigator.mediaSession.setActionHandler('play', start);
    navigator.mediaSession.setActionHandler('pause', stop);
  }
})();