// المميزات: كروت طولية مع سكرول + تنقل بالأرقام وتمييز الكارت الظاهر
const list = document.getElementById('f-list');
if (list) {
  const cards = [...list.children], btns = [...document.querySelectorAll('.fn-btn')];
  const count = document.getElementById('f-count'), bar = document.getElementById('f-bar'), pad = n => String(n).padStart(2, '0');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function mark(i) {
    cards.forEach((c, k) => c.classList.toggle('on', k === i));
    btns.forEach((b, k) => k === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
    count.textContent = `${pad(i + 1)} / ${pad(cards.length)}`; bar.style.width = ((i + 1) / cards.length * 100) + '%';
  }
  btns.forEach((b, i) => b.onclick = () => { cards[i].scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }); mark(i); });
  function sync() { // الكارت الأقرب لمنتصف الشاشة هو النشط
    const mid = innerHeight * 0.5; let best = 0, d = Infinity;
    cards.forEach((c, i) => { const r = c.getBoundingClientRect(), dist = Math.abs(r.top + r.height / 2 - mid); if (dist < d) { d = dist; best = i; } });
    mark(best);
  }
  let t; addEventListener('scroll', () => { cancelAnimationFrame(t); t = requestAnimationFrame(sync); }, { passive: true });
  addEventListener('resize', sync); sync();
}
