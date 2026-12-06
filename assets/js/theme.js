// الوضع الفاتح/الداكن: يحترم إعداد الجهاز، وإذا اختار الزائر يُحفظ اختياره
(() => {
  const K = 'theme', root = document.documentElement, mq = matchMedia('(prefers-color-scheme: dark)');
  const saved = () => { try { const v = localStorage.getItem(K); return v === 'dark' || v === 'light' ? v : null; } catch { return null; } };
  let mem = null; // اختيار الجلسة إذا كان التخزين غير متاح
  const resolve = () => mem || saved() || (mq.matches ? 'dark' : 'light');
  function apply() {
    const t = resolve(); root.dataset.theme = t;
    document.querySelectorAll('[data-theme-toggle]').forEach(b => {
      b.setAttribute('aria-pressed', t === 'dark');
      b.setAttribute('aria-label', t === 'dark' ? 'التبديل إلى الوضع الفاتح' : 'التبديل إلى الوضع الداكن');
    });
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', t === 'dark' ? '#0b2219' : '#eef7f1');
  }
  apply();
  document.addEventListener('DOMContentLoaded', apply);
  document.addEventListener('click', e => {
    if (!e.target.closest('[data-theme-toggle]')) return;
    mem = resolve() === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem(K, mem); } catch {}
    apply();
  });
  mq.addEventListener('change', () => { if (!saved() && !mem) apply(); });
  window.syncTheme = apply;
})();
