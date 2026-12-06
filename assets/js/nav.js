// قائمة الموبايل (هامبرغر) + ظل الهيدر عند السكرول
(() => {
  const btn = document.getElementById('menu-btn'), menu = document.getElementById('site-menu'), head = document.querySelector('.site-header');
  if (head) addEventListener('scroll', () => head.classList.toggle('scrolled', scrollY > 8), { passive: true });
  if (!btn || !menu) return;
  const set = open => { menu.classList.toggle('open', open); btn.setAttribute('aria-expanded', open); btn.setAttribute('aria-label', open ? 'إغلاق القائمة' : 'فتح القائمة'); };
  btn.addEventListener('click', () => set(!menu.classList.contains('open')));
  menu.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('open')) { set(false); btn.focus(); } });
  document.addEventListener('click', e => { if (!e.target.closest('.site-header')) set(false); });
})();
