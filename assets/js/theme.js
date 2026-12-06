// دارك/لايت: بيتبع إعداد الجهاز لحد ما الزائر يختار، والاختيار بيتحفظ
(function () {
  var KEY = 'theme', root = document.documentElement;
  function saved() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function current() { return root.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); }
  var s = saved(); if (s === 'dark' || s === 'light') root.dataset.theme = s;
  var ICON = '<svg class="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg><svg class="moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z"/></svg>';
  window.themeButton = function (cls) { return '<button type="button" class="theme-btn ' + (cls || '') + '" data-theme-toggle aria-label="تبديل الوضع الداكن/الفاتح" title="تبديل الوضع">' + ICON + '</button>'; };
  document.addEventListener('click', function (e) {
    if (!e.target.closest('[data-theme-toggle]')) return;
    var n = current() === 'dark' ? 'light' : 'dark'; root.dataset.theme = n;
    try { localStorage.setItem(KEY, n); } catch (err) {}
  });
  document.addEventListener('DOMContentLoaded', function () {
    if (!document.getElementById('site-header') && !document.querySelector('[data-theme-toggle]')) document.body.insertAdjacentHTML('beforeend', window.themeButton('float'));
  });
})();
