// الحركة المميزة الوحيدة: النص يتلوّن كلمة كلمة من الباهت إلى الواضح مع النزول
(() => {
  const els = [...document.querySelectorAll('.scrub')]; if (!els.length) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { els.forEach(e => e.classList.add('done')); return; }
  const items = els.map(el => {
    const words = el.textContent.trim().split(/\s+/);
    el.setAttribute('aria-label', words.join(' '));
    el.innerHTML = words.map(w => `<span class="w" aria-hidden="true">${w}</span>`).join(' ');
    return { el, ws: [...el.children], lit: 0 };
  });
  const active = new Set(); let queued = false;
  function update() {
    queued = false; const vh = innerHeight, start = vh * .94, end = vh * .55;
    for (const it of active) {
      const p = Math.min(1, Math.max(0, (start - it.el.getBoundingClientRect().top) / (start - end)));
      const n = Math.round(p * it.ws.length);
      if (n !== it.lit) { it.ws.forEach((w, i) => w.classList.toggle('on', i < n)); it.lit = n; }
    }
  }
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  const io = new IntersectionObserver(es => { es.forEach(e => { const it = items.find(i => i.el === e.target); e.isIntersecting ? active.add(it) : (active.delete(it), it.lit = -1); }); queue(); }, { rootMargin: '0px 0px 10% 0px' });
  items.forEach(i => io.observe(i.el));
  addEventListener('scroll', queue, { passive: true }); addEventListener('resize', queue);
  // نص تجاوزه الزائر بالكامل (فوق الشاشة) يظهر واضحًا
  addEventListener('load', () => items.forEach(i => { if (i.el.getBoundingClientRect().bottom < 0) i.ws.forEach(w => w.classList.add('on')); }));
})();
