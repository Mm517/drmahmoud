// كروت المميزات: تنقل بالأسهم والنقاط والسحب (متوافق مع RTL)
const track = document.getElementById('f-track');
if (track) {
  const cards = [...track.children], pad = n => String(n).padStart(2, '0');
  const prev = document.getElementById('f-prev'), next = document.getElementById('f-next');
  const count = document.getElementById('f-count'), dotsBox = document.getElementById('f-dots');
  const rtl = getComputedStyle(track).direction === 'rtl';
  const edge = el => { const r = el.getBoundingClientRect(); return rtl ? r.right : r.left; };
  const dots = cards.map((_, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'f-dot'; b.setAttribute('aria-label', 'الميزة ' + (i + 1));
    b.onclick = () => go(i); dotsBox.append(b); return b;
  });
  let cur = 0, intent = null; // intent: الكارت اللي المستخدم اختاره بالزر/النقطة (مهم لأن آخر كروت مبتوصلش لبداية الشاشة)
  function go(i) { i = Math.max(0, Math.min(cards.length - 1, i)); intent = i; sync(); cards[i].scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'start' }); }
  function sync() {
    const e = edge(track), atEnd = Math.abs(track.scrollWidth - track.clientWidth - Math.abs(track.scrollLeft)) < 4;
    cur = intent !== null ? intent : atEnd ? cards.length - 1 : cards.reduce((b, c, i) => Math.abs(edge(c) - e) < Math.abs(edge(cards[b]) - e) ? i : b, 0);
    cards.forEach((c, i) => c.classList.toggle('on', i === cur));
    dots.forEach((d, i) => i === cur ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current'));
    count.textContent = `${pad(cur + 1)} / ${pad(cards.length)}`;
    prev.disabled = cur === 0; next.disabled = cur === cards.length - 1;
  }
  for (const ev of ['wheel', 'touchstart', 'pointerdown']) track.addEventListener(ev, () => { intent = null; }, { passive: true });
  prev.onclick = () => go(cur - 1); next.onclick = () => go(cur + 1);
  track.addEventListener('scroll', () => requestAnimationFrame(sync), { passive: true });
  track.addEventListener('keydown', e => {
    const k = e.key; if (k !== 'ArrowLeft' && k !== 'ArrowRight') return; e.preventDefault();
    go(cur + ((k === 'ArrowLeft') === rtl ? 1 : -1));
  });
  addEventListener('resize', sync); sync();
}
