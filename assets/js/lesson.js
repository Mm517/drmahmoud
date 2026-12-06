import { requireUser } from './auth.js';
import { mountHeader, esc } from './ui.js';
import { getLesson, getMedia } from './courses.js';
import { renderPaywall } from './paywall.js';
const u = await requireUser(); await mountHeader();
const root = document.getElementById('lesson-root'), id = +(document.querySelector('main').dataset.lesson || location.pathname.match(/\/lessons\/(\d+)/)?.[1]);
const { data: l } = await getLesson(id);
if (!l) { root.innerHTML = '<p class="empty">الدرس ده مش موجود.</p>'; throw new Error('nf'); }
document.title = l.title;
root.innerHTML = `<p><a href="/courses/">كل الكورسات</a> / <a href="/courses/${esc(l.courses.slug)}/">${esc(l.courses.title)}</a></p><h1>${esc(l.title)}</h1><div id="body"></div>`;
const body = document.getElementById('body'), { data: m } = await getMedia(id); // الـ RLS بترجّع بيانات بس لو عنده صلاحية
if (!m) renderPaywall(body, l.courses, u.id);
else body.innerHTML = (m.video_url ? `<div class="video"><iframe src="${esc(embed(m.video_url))}" allowfullscreen></iframe></div>` : '') + (m.notes_html ? `<div class="notes">${m.notes_html}</div>` : '');
function embed(url) { const x = url.match(/(?:v=|youtu\.be\/|embed\/)([\w-]{11})/); return x ? `https://www.youtube.com/embed/${x[1]}` : url; }
