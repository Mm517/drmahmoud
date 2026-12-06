// آراء الطلاب: كروت متكدّسة بتتقلب (فليب) بين واحد والتاني — أسهم + نقط + سحب + تلقائي
const deck = document.getElementById('deck');
if (deck) {
  const cards = [...deck.querySelectorAll('.review')], dots = [...deck.querySelectorAll('.deck-dot')], n = cards.length;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches; let i = 0, timer, hold = false;
  const paint = () => {
    cards.forEach((c, k) => {
      const d = (k - i + n) % n; c.dataset.pos = d === 0 ? '0' : d === 1 ? '1' : d === 2 ? '2' : d === n - 1 ? 'out' : 'far';
      c.setAttribute('aria-hidden', d === 0 ? 'false' : 'true'); c.inert = d !== 0;
    });
    dots.forEach((b, k) => k === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
  };
  const go = k => { i = (k + n) % n; paint(); };
  const auto = () => { clearInterval(timer); if (!reduce) timer = setInterval(() => { if (!hold) go(i + 1); }, 6500); };
  deck.querySelector('.deck-prev').onclick = () => { go(i - 1); auto(); };
  deck.querySelector('.deck-next').onclick = () => { go(i + 1); auto(); };
  dots.forEach((b, k) => b.onclick = () => { go(k); auto(); });
  deck.addEventListener('mouseenter', () => hold = true); deck.addEventListener('mouseleave', () => hold = false);
  deck.addEventListener('focusin', () => hold = true); deck.addEventListener('focusout', () => hold = false);
  deck.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') { go(i + 1); auto(); } if (e.key === 'ArrowRight') { go(i - 1); auto(); } });
  let x0 = null; const st = deck.querySelector('.deck-stage');
  st.addEventListener('pointerdown', e => { x0 = e.clientX; });
  st.addEventListener('pointerup', e => { if (x0 === null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 40) { go(i + (dx < 0 ? 1 : -1)); auto(); } });
  st.addEventListener('pointercancel', () => x0 = null);
  paint(); auto();
}
