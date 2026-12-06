import { user } from './auth.js';
import { mountHeader, esc } from './ui.js';
import { listCourses, listLessons, myCourseIds } from './courses.js';
import { CURRICULUM } from './curriculum.js';
const root = document.getElementById('courses');
const u = await user(); mountHeader();
if (u) for (const id of ['hero-cta', 'cta-btn']) { const a = document.getElementById(id); a.href = '#courses-sec'; a.textContent = 'ابدأ المذاكرة'; }
const [cr, lr, mine] = await Promise.all([listCourses(), listLessons(), u ? myCourseIds(u.id) : []]).catch(() => [{}, {}, []]);
const courses = cr?.data || [], lessons = lr?.data || [];
root.innerHTML = CURRICULUM.map(m => {
  const c = courses.find(x => x.slug === m.slug);
  const cover = `<div class="course-cover"><img src="${m.img}" alt="${esc(m.title)} - ${esc(m.unit)}" loading="lazy" width="768" height="512"></div>`;
  const head = (chip, cls = '') => `<div class="course-head"><span class="chip">${esc(m.unit)}</span><span class="chip ${cls}">${chip}</span></div>`;
  if (!c) return `<article class="course soon">${cover}<div class="course-body">${head('قريبًا')}<h3>${esc(m.title)}</h3><p>${esc(m.desc)}</p></div></article>`;
  const owned = !c.price || mine.includes(c.id), ls = lessons.filter(l => l.course_id === c.id);
  const price = !c.price ? 'مجاني' : owned ? 'مشترك' : esc(c.price) + ' جنيه';
  const body = !u ? '<a class="btn sm go" href="/register/">سجّل لتبدأ</a>' : `<a class="btn sm go" href="/courses/${esc(c.slug)}/">${ls.length} درس · افتح الكورس</a>`;
  return `<article class="course" data-subject="${esc(c.subject)}">${cover}<div class="course-body">${head(price, !c.price ? 'ok' : owned ? 'ok' : 'paid')}<h3><a class="stretch" href="/courses/${esc(c.slug)}/">${esc(m.title)}</a></h3><p>${esc(m.desc)}</p>${body}</div></article>`;
}).join('');
