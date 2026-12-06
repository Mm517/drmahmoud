import { needUser } from './guard.js';
import { mountHeader, esc, egp, icon, dateAr } from './ui.js';
import { sb } from './supabase.js';
import { loadCourses, lessonUrl, safeLink, courseCard } from './api.js';
const u = await needUser(); await mountHeader();
const [courses, bn, ex] = await Promise.all([
  loadCourses(u.id),
  sb.from('banners').select('*').eq('active', true).order('position'),
  sb.from('exams').select('id,title,duration_min,total_marks,courses(title)').eq('published', true).order('id'),
]);
// ---- البانر: من جدول banners، وفيه بدائل جاهزة لو الجدول فاضي ----
const DEF = courses.map(c => ({ title: `ابدأ ${c.title} مع د. محمود فتحي`, image_url: c.img, link: `/courses/${c.slug}/` }));
const banners = bn.data?.length ? bn.data : DEF;
const bEl = document.getElementById('banner');
bEl.innerHTML = banners.map((b, i) => `<div class="b-slide${i ? '' : ' on'}" role="group" aria-roledescription="شريحة" aria-label="${i + 1} من ${banners.length}">
  <div class="b-text"><span class="chip">حصري</span><h2>${esc(b.title)}</h2>${b.subtitle ? `<p>${esc(b.subtitle)}</p>` : ''}<a class="btn lg" href="${esc(safeLink(b.link))}">شوف التفاصيل</a></div>
  <div class="b-img"><img src="${esc(b.image_url)}" alt="" ${i ? 'loading="lazy"' : ''}></div></div>`).join('') +
  (banners.length > 1 ? `<div class="b-ctrl"><button class="b-btn" id="b-pp" aria-label="إيقاف التبديل التلقائي">❚❚</button><button class="b-btn" id="b-prev" aria-label="السابق">›</button>${banners.map((_, i) => `<button class="b-dot" aria-label="الشريحة ${i + 1}"></button>`).join('')}<button class="b-btn" id="b-next" aria-label="التالي">‹</button></div>` : '');
if (banners.length > 1) {
  const sl = [...bEl.querySelectorAll('.b-slide')], dots = [...bEl.querySelectorAll('.b-dot')]; let i = 0, timer, playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const go = n => { i = (n + sl.length) % sl.length; sl.forEach((s, k) => s.classList.toggle('on', k === i)); dots.forEach((d, k) => k === i ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current')); };
  const stop = () => clearInterval(timer), start = () => { stop(); if (playing) timer = setInterval(() => go(i + 1), 6000); };
  const pp = document.getElementById('b-pp'); const sync = () => { pp.textContent = playing ? '❚❚' : '▶'; pp.setAttribute('aria-label', playing ? 'إيقاف التبديل التلقائي' : 'تشغيل التبديل التلقائي'); };
  pp.onclick = () => { playing = !playing; sync(); start(); };
  document.getElementById('b-prev').onclick = () => { go(i - 1); start(); }; document.getElementById('b-next').onclick = () => { go(i + 1); start(); };
  dots.forEach((d, k) => d.onclick = () => { go(k); start(); });
  bEl.onmouseenter = bEl.onfocusin = stop; bEl.onmouseleave = bEl.onfocusout = start; go(0); sync(); start();
}
// ---- الأقسام ----
const P = {
  exclusive: (courses.some(c => c.exclusive) ? `<div class="cards">${courses.filter(c => c.exclusive).map(c => courseCard(c, esc, egp)).join('')}</div>` : '') + `<div class="cards"${courses.some(c => c.exclusive) ? ' style="margin-top:1.2rem"' : ''}>${banners.map(b => `<article class="c-card"><div class="c-cover"><img src="${esc(b.image_url)}" alt="" loading="lazy"></div><div class="c-body"><span class="chip">حصري</span><h3>${esc(b.title)}</h3>${b.subtitle ? `<p>${esc(b.subtitle)}</p>` : ''}<div class="c-foot"><a class="btn sm" href="${esc(safeLink(b.link))}">شوف التفاصيل</a></div></div></article>`).join('')}</div>`,
  courses: `<div class="cards">${courses.map(c => courseCard(c, esc, egp)).join('')}</div>`,
  lessons: courses.map(c => `<section class="group"><h2>${esc(c.title)} <span class="chip">${esc(c.unit)}</span></h2>${c.lessons.length ? `<ul class="list">${c.lessons.map(l => {
    const open = l.is_free || c.owned; return `<li><a class="item" href="${open ? lessonUrl(c.slug, l.id) : '/pay/?course=' + c.slug}">${icon(open ? 'abc' : 'secure')}<span class="grow"><h3>${esc(l.title)}</h3></span>${l.is_free && c.price ? '<span class="chip ok">مجاني</span>' : open ? '' : '<span class="chip paid">للمشتركين</span>'}</a></li>`;
  }).join('')}</ul>` : '<p class="empty">الدروس هتتضاف قريبًا.</p>'}</section>`).join(''),
  exams: ex.data?.length ? `<ul class="list">${ex.data.map(e => `<li class="item">${icon('checklist')}<span class="grow"><h3>${esc(e.title)}</h3><span class="meta"><span class="chip">${esc(e.courses?.title)}</span><span class="chip">${e.duration_min} دقيقة</span><span class="chip">${e.total_marks} درجة</span></span></span><a class="btn sm" href="/exams/">الامتحانات</a></li>`).join('')}</ul>` : '<p class="empty">مفيش امتحانات متاحة دلوقتي. الامتحانات بتظهر لما تشترك في الكورس.</p>',
};
const tabs = [...document.querySelectorAll('.tab')], panels = Object.fromEntries([...document.querySelectorAll('[role=tabpanel]')].map(p => [p.dataset.k, p]));
for (const k in panels) panels[k].innerHTML = P[k];
function show(k, focus) {
  if (!panels[k]) k = 'courses';
  tabs.forEach(t => { const on = t.dataset.k === k; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; if (on && focus) t.focus(); });
  for (const x in panels) panels[x].hidden = x !== k;
}
tabs.forEach((t, i) => {
  t.onclick = () => { history.replaceState(null, '', t.dataset.k === 'courses' ? '/courses/' : '#' + t.dataset.k); show(t.dataset.k); dispatchEvent(new Event('hashchange')); };
  t.onkeydown = e => { const d = { ArrowLeft: 1, ArrowRight: -1 }[e.key]; if (d) { e.preventDefault(); const n = tabs[(i + d + tabs.length) % tabs.length]; show(n.dataset.k, true); } };
});
addEventListener('hashchange', () => show(location.hash.slice(1)));
show(location.hash.slice(1)); document.getElementById('app').removeAttribute('aria-busy');
