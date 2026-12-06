// أكورديون الأسئلة الشائعة (أزرار + ARIA + أسهم الكيبورد)
(() => {
  const root = document.querySelector('[data-accordion]'); if (!root) return;
  const qs = [...root.querySelectorAll('.faq-q')];
  const toggle = (q, open) => { q.setAttribute('aria-expanded', open); document.getElementById(q.getAttribute('aria-controls')).hidden = !open; };
  qs.forEach(q => q.addEventListener('click', () => toggle(q, q.getAttribute('aria-expanded') !== 'true')));
  root.addEventListener('keydown', e => {
    const i = qs.indexOf(document.activeElement); if (i < 0) return;
    const next = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: qs.length - 1 }[e.key];
    if (next === undefined) return; e.preventDefault(); qs[(next + qs.length) % qs.length].focus();
  });
})();
