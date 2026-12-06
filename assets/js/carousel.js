// كاروسيل الكورسات (نفس شكل المنصات: كروت أفقية + أسهم) — بيتستخدم في الرئيسية وصفحة الكورسات
import { esc, egp } from './ui.js';
const ARROW = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const BOOK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2zM4 21V5M9 7h6"/></svg>';

export function courseCardHTML(c) {
  const live = !!c.db, free = live && !c.price, n = c.lessons.length;
  const status = !live ? '<span class="cc-chip off">قريبًا</span>' : c.owned ? `<span class="cc-chip ok">${free ? 'مجاني' : 'مشترك'}</span>` : '';
  const price = !live ? '' : `<div class="cc-price"><b>${free ? 'مجاني' : egp(c.price)}</b>${c.oldPrice > c.price ? `<span class="cc-old">بدلًا من <del>${egp(c.oldPrice)}</del></span>` : ''}</div>`;
  const acts = !live ? '<span class="cc-btn off">هيتفتح قريبًا</span>'
    : `<a class="cc-btn main" href="/courses/${esc(c.slug)}/">الدخول للكورس</a>${c.owned ? '' : `<a class="cc-btn buy" href="/pay/?course=${esc(c.slug)}">الاشتراك في الكورس !</a>`}`;
  return `<article class="cc-card${live ? '' : ' soon'}" role="listitem">
  <div class="cc-cover"><img src="${esc(c.img)}" alt="${esc(c.title)} - ${esc(c.unit)}" loading="lazy" width="768" height="512"><span class="cc-unit">${esc(c.unit)}</span>${status}</div>
  <div class="cc-body"><h3>${live ? `<a class="stretch" href="/courses/${esc(c.slug)}/">${esc(c.title)}</a>` : esc(c.title)}</h3>
  ${price}<p class="cc-desc">${esc(c.desc)}</p>
  ${live ? `<span class="cc-meta">${BOOK} ${n ? n + ' درس' : 'الدروس هتتضاف قريبًا'}</span>` : ''}
  <div class="cc-acts">${acts}</div></div></article>`;
}

export const carouselHTML = courses => `<div class="carousel" data-carousel>
  <button type="button" class="car-btn car-prev" aria-label="السابق">${ARROW('M9 5l7 7-7 7')}</button>
  <div class="car-track" role="list" tabindex="0" aria-label="الكورسات">${courses.map(courseCardHTML).join('')}</div>
  <button type="button" class="car-btn car-next" aria-label="التالي">${ARROW('M15 5l-7 7 7 7')}</button></div>`;

export const carouselSkeleton = (n = 4) => `<div class="car-skel" aria-hidden="true">${'<div class="sk-card"><div class="sk sk-img"></div><div class="sk-body"><span class="sk sk-line w70 h"></span><span class="sk sk-line w30"></span><span class="sk sk-line w90"></span><span class="sk sk-btn"></span></div></div>'.repeat(n)}</div>`;

export function mountCarousel(root) {
  const t = root.querySelector('.car-track'), prev = root.querySelector('.car-prev'), next = root.querySelector('.car-next');
  const rtl = getComputedStyle(t).direction === 'rtl', reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const step = () => { const c = t.firstElementChild; return c ? c.getBoundingClientRect().width + (parseFloat(getComputedStyle(t).columnGap) || 0) : 300; };
  const move = k => t.scrollBy({ left: (rtl ? -1 : 1) * k * step(), behavior: reduce ? 'auto' : 'smooth' });
  let raf; const sync = () => { const max = t.scrollWidth - t.clientWidth, p = Math.abs(t.scrollLeft); prev.disabled = p < 4; next.disabled = p > max - 4; root.classList.toggle('no-scroll', max < 4); };
  prev.onclick = () => move(-1); next.onclick = () => move(1);
  t.addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(sync); }, { passive: true });
  t.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') { e.preventDefault(); move(rtl ? 1 : -1); } if (e.key === 'ArrowRight') { e.preventDefault(); move(rtl ? -1 : 1); } });
  addEventListener('resize', sync); sync();
}
