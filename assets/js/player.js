// مشغّل فيديو مخصص (يوتيوب أو ملف mp4) من غير واجهة يوتيوب.
// اسم الطالب بيظهر بخط صغير وخافت كل 10 ثواني في مكان عشوائي على الشاشة.
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = t => { t = Math.max(0, Math.floor(t || 0)); const h = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60), s = t % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s).padStart(2, '0'); };
const ytId = url => (String(url).match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/) || [])[1];
let apiP;
const loadYT = () => apiP ||= new Promise((res, rej) => {
  if (window.YT?.Player) return res(window.YT);
  const prev = window.onYouTubeIframeAPIReady; window.onYouTubeIframeAPIReady = () => { prev?.(); res(window.YT); };
  const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = () => { apiP = null; rej(new Error('yt')); }; document.head.append(s);
});
const svg = d => `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${d}"/></svg>`;
const IC = {
  play: svg('M8 5v14l11-7z'), pause: svg('M6 5h4v14H6zM14 5h4v14h-4z'),
  vol: svg('M3 9v6h4l5 5V4L7 9zm13.5 3A4.5 4.5 0 0 0 14 8v8a4.5 4.5 0 0 0 2.5-4z'),
  mute: svg('M3 9v6h4l5 5V4L7 9zm14.6 3 2.4-2.4-1.4-1.4-2.4 2.4-2.4-2.4-1.4 1.4 2.4 2.4-2.4 2.4 1.4 1.4 2.4-2.4 2.4 2.4 1.4-1.4z'),
  full: svg('M5 5h5v2H7v3H5zm9 0h5v5h-2V7h-3zM5 14h2v3h3v2H5zm12 0h2v5h-5v-2h3z'),
  back: svg('M12 5V2L7 6l5 4V7a6 6 0 1 1-6 6H4a8 8 0 1 0 8-8z'),
};
const RATES = [1, 1.25, 1.5, 2, 0.75];
export async function mountPlayer(host, { url, name = '' }) {
  const id = ytId(url), isFile = /\.(mp4|webm)(\?|$)/i.test(url);
  if (!id && !isFile) { // مصدر غير معروف: iframe عادي + اسم الطالب بس
    host.innerHTML = `<div class="vp" dir="ltr"><iframe src="${esc(url)}" allowfullscreen referrerpolicy="no-referrer"></iframe><span class="vp-mark" aria-hidden="true"></span></div>`;
    return mark(host.querySelector('.vp'), name);
  }
  host.innerHTML = `<div class="vp" dir="ltr" tabindex="0" role="group" aria-label="مشغّل الفيديو">
  <div class="vp-media"></div>${id ? `<img class="vp-poster" src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt="">` : ''}
  <div class="vp-shield"></div><span class="vp-mark" aria-hidden="true"></span>
  <button type="button" class="vp-big" aria-label="تشغيل">${IC.play}</button>
  <div class="vp-end" hidden><button type="button" class="vp-replay">إعادة الدرس</button></div>
  <div class="vp-bar"><input class="vp-seek" type="range" min="0" max="1000" value="0" aria-label="موضع الفيديو">
   <div class="vp-row"><button type="button" data-a="play" aria-label="تشغيل / إيقاف">${IC.play}</button><button type="button" data-a="back" aria-label="رجوع 10 ثواني">${IC.back}</button>
   <span class="vp-time">0:00 / 0:00</span><span class="vp-sp"></span>
   <button type="button" data-a="rate" aria-label="السرعة">1×</button><button type="button" data-a="mute" aria-label="كتم الصوت">${IC.vol}</button><button type="button" data-a="full" aria-label="ملء الشاشة">${IC.full}</button></div></div></div>`;
  const vp = host.querySelector('.vp'), q = s => vp.querySelector(s), seek = q('.vp-seek'), time = q('.vp-time'), end = q('.vp-end'), media = q('.vp-media');
  let api, playing = false, hideT, dragging = false, ri = 0;
  function state(s) {
    if (!s) return;
    playing = s === 'play'; vp.classList.toggle('playing', playing); end.hidden = s !== 'end';
    q('[data-a=play]').innerHTML = playing ? IC.pause : IC.play;
    if (playing) { vp.classList.add('started'); q('.vp-poster')?.remove(); wake(); } else { clearTimeout(hideT); vp.classList.add('ui'); }
  }
  function wake() { vp.classList.add('ui'); clearTimeout(hideT); if (playing) hideT = setTimeout(() => vp.classList.remove('ui'), 2800); }
  if (id) {
    const YT = await loadYT(), slot = document.createElement('div'); media.append(slot); let P;
    await new Promise(res => { P = new YT.Player(slot, { videoId: id, host: 'https://www.youtube-nocookie.com', playerVars: { controls: 0, disablekb: 1, fs: 0, modestbranding: 1, rel: 0, iv_load_policy: 3, playsinline: 1, cc_load_policy: 0, origin: location.origin }, events: { onReady: res, onStateChange: e => state(e.data === 1 ? 'play' : e.data === 0 ? 'end' : e.data === 2 ? 'pause' : null) } }); });
    api = { play: () => P.playVideo(), pause: () => P.pauseVideo(), t: () => P.getCurrentTime(), d: () => P.getDuration(), seek: s => P.seekTo(s, true), rate: r => P.setPlaybackRate(r), mute: m => m ? P.mute() : P.unMute(), muted: () => P.isMuted() };
  } else {
    const v = document.createElement('video'); v.src = url; v.playsInline = true; v.preload = 'metadata'; v.controlsList = 'nodownload'; v.disablePictureInPicture = true; media.append(v);
    v.onplay = () => state('play'); v.onpause = () => !v.ended && state('pause'); v.onended = () => state('end');
    api = { play: () => v.play(), pause: () => v.pause(), t: () => v.currentTime, d: () => v.duration, seek: s => { v.currentTime = s; }, rate: r => { v.playbackRate = r; }, mute: m => { v.muted = m; }, muted: () => v.muted };
  }
  const toggle = () => playing ? api.pause() : api.play();
  q('.vp-shield').onclick = toggle; q('.vp-big').onclick = toggle;
  q('.vp-replay').onclick = () => { api.seek(0); api.play(); };
  vp.onmousemove = vp.ontouchstart = wake;
  vp.addEventListener('contextmenu', e => e.preventDefault());
  q('.vp-bar').onclick = e => {
    const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a;
    if (a === 'play') toggle();
    if (a === 'back') api.seek(Math.max(0, api.t() - 10));
    if (a === 'rate') { ri = (ri + 1) % RATES.length; api.rate(RATES[ri]); b.textContent = RATES[ri] + '×'; }
    if (a === 'mute') { const m = !api.muted(); api.mute(m); b.innerHTML = m ? IC.mute : IC.vol; }
    if (a === 'full') { if (document.fullscreenElement) document.exitFullscreen(); else if (vp.requestFullscreen) vp.requestFullscreen(); else vp.classList.toggle('pseudo-fs'); }
  };
  const paint = () => seek.style.setProperty('--p', (seek.value / 10) + '%');
  seek.oninput = () => { dragging = true; paint(); const d = api.d() || 0; time.textContent = `${fmt(seek.value / 1000 * d)} / ${fmt(d)}`; };
  seek.onchange = () => { api.seek(seek.value / 1000 * (api.d() || 0)); dragging = false; };
  const tick = setInterval(() => {
    if (!vp.isConnected) return clearInterval(tick); if (dragging) return;
    const d = api.d() || 0, t = api.t() || 0; if (d) { seek.value = t / d * 1000; paint(); time.textContent = `${fmt(t)} / ${fmt(d)}`; }
  }, 250);
  vp.onkeydown = e => {
    const k = { ' ': toggle, k: toggle, ArrowRight: () => api.seek(api.t() + 5), ArrowLeft: () => api.seek(Math.max(0, api.t() - 5)), m: () => q('[data-a=mute]').click(), f: () => q('[data-a=full]').click() }[e.key];
    if (k) { e.preventDefault(); k(); wake(); }
  };
  mark(vp, name);
}
function mark(vp, name) {
  const el = vp.querySelector('.vp-mark'); if (!el || !name) return; el.textContent = name;
  const show = () => {
    if (!vp.isConnected) return clearInterval(tm);
    el.style.top = (8 + Math.random() * 70) + '%'; el.style.left = (4 + Math.random() * 52) + '%';
    el.classList.add('show'); setTimeout(() => el.classList.remove('show'), 3000);
  };
  const tm = setInterval(show, 10000); setTimeout(show, 2500);
}
