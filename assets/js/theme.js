// دارك/لايت: بيتبع إعداد الجهاز لحد ما الزائر يختار، والاختيار بيتحفظ (data-theme بتتحط دايمًا عشان الأيقونة والألوان يتطابقوا)
(function () {
  var KEY = 'theme', root = document.documentElement, mq = matchMedia('(prefers-color-scheme: dark)');
  function saved() { try { var v = localStorage.getItem(KEY); return v === 'dark' || v === 'light' ? v : null; } catch (e) { return null; } }
  function apply(t) {
    root.dataset.theme = t;
    var m = document.querySelector('meta[name=theme-color]'); if (m) m.content = t === 'dark' ? '#0c1612' : '#f2f7f1';
    document.querySelectorAll('[data-theme-toggle]').forEach(function (b) { b.setAttribute('aria-checked', t === 'dark'); });
  }
  apply(saved() || (mq.matches ? 'dark' : 'light'));
  (mq.addEventListener ? mq.addEventListener.bind(mq, 'change') : mq.addListener.bind(mq))(function (e) { if (!saved()) apply(e.matches ? 'dark' : 'light'); });
  var ICON = '<span class="tb-knob"><svg class="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2.5 12h2M19.5 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg><svg class="moon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z"/></svg></span>';
  window.themeButton = function (cls) { return '<button type="button" role="switch" aria-checked="' + (root.dataset.theme === 'dark') + '" class="theme-btn ' + (cls || '') + '" data-theme-toggle aria-label="الوضع الداكن" title="تبديل الوضع">' + ICON + '</button>'; };
  document.addEventListener('click', function (e) {
    if (!e.target.closest('[data-theme-toggle]')) return;
    var n = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem(KEY, n); } catch (err) {}
    apply(n);
  });
  document.addEventListener('DOMContentLoaded', function () {
    if (!document.getElementById('site-header') && !document.querySelector('[data-theme-toggle]')) document.body.insertAdjacentHTML('beforeend', window.themeButton('float'));
  });
})();
