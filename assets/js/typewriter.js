// أنيميشن الكتابة لعنوان الهيرو: بيكتب حرف حرف ومكانه محجوز من الأول (من غير ما الصفحة تتحرك)
const h = document.getElementById('hero-title');
if (h) {
  const lines = JSON.parse(h.dataset.lines), live = h.querySelector('.tw-live');
  const total = lines.reduce((n, l) => n + l.length, 0), reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const draw = n => {
    let out = '', left = n;
    lines.forEach((l, i) => { const part = l.slice(0, Math.max(0, left)); left -= l.length; if (!part) return; out += (i ? '<br>' : '') + (i === lines.length - 1 ? `<span class="acc">${part}</span>` : part); });
    live.innerHTML = out + (n < total || !reduce ? '<i class="tw-caret"></i>' : '');
  };
  if (reduce) { draw(total); } else {
    let n = 0; const tick = () => { draw(++n); if (n < total) setTimeout(tick, 70 + Math.random() * 60); else h.classList.add('done'); };
    draw(0); setTimeout(tick, 450);
  }
}
