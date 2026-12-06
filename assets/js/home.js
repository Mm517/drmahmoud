import { user } from './auth.js';
import { mountHeader, esc } from './ui.js';
import { listCourses, listLessons, myCourseIds } from './courses.js';
const u = await user(); await mountHeader();
const [{ data: courses }, { data: lessons }, mine] = await Promise.all([listCourses(), listLessons(), u ? myCourseIds(u.id) : []]);
if (!u) document.getElementById('notice').innerHTML = '<p class="msg">أنت تتصفح كزائر. الدروس المجانية متاحة لك، وللدروس المدفوعة <a href="/register/">أنشئ حسابًا</a> أو <a href="/login/">سجّل دخولك</a>.</p>';
const root = document.getElementById('courses');
root.innerHTML = !courses?.length ? '<p class="empty">الكورسات ستظهر هنا أول ما تتضاف.</p>' : courses.map(c => {
  const owned = !c.price || mine.includes(c.id), ls = (lessons || []).filter(l => l.course_id === c.id);
  return `<article class="course" id="${esc(c.slug)}" data-subject="${esc(c.subject)}">
    <div class="course-head"><span class="chip">${esc(c.subject)}${c.grade ? ' - ' + esc(c.grade) : ''}</span><span class="chip ${owned ? 'ok' : 'paid'}">${!c.price ? 'مجاني' : owned ? 'مشترك' : esc(c.price) + ' جنيه'}</span></div>
    <h3>${esc(c.title)}</h3><p>${esc(c.description)}</p>
    <details${location.hash === '#' + encodeURIComponent(c.slug) ? ' open' : ''}><summary>${ls.length} درس</summary><ul class="lessons">${ls.map(l => `<li><a href="/courses/${esc(c.slug)}/lessons/${l.id}/"><span>${l.is_free || owned ? '' : '🔒 '}${esc(l.title)}</span>${l.is_free && c.price ? '<small>مجاني</small>' : ''}</a></li>`).join('')}</ul></details></article>`;
}).join('');
document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
