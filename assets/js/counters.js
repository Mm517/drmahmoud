// عدّ الأرقام مرة واحدة عند ظهورها
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fmt = n => Math.round(n).toLocaleString('ar-EG');
function run(el) {
  const to = +el.dataset.count, suffix = el.dataset.suffix || '';
  if (reduce) { el.textContent = fmt(to) + suffix; return; }
  const t0 = performance.now(), dur = 1500;
  (function tick(t) {
    const p = Math.min(1, (t - t0) / dur);
    el.textContent = fmt(to * (1 - Math.pow(1 - p, 3))) + suffix;
    if (p < 1) requestAnimationFrame(tick);
  })(t0);
}
export function observeCounters(root = document) {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); run(e.target); } }), { threshold: .5 });
  root.querySelectorAll('[data-count]').forEach(el => { el.textContent = fmt(0) + (el.dataset.suffix || ''); io.observe(el); });
}
