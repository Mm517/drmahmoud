import { needUser } from './guard.js';
import { mountHeader, esc, icon, toast } from './ui.js';
import { sb } from './supabase.js';
import { loadCourses } from './api.js';
const u = await needUser(); await mountHeader();
const root = document.getElementById('exams');
const [{ data: ex, error }, rs, courses] = await Promise.all([
  sb.from('exams').select('*, courses(title,slug)').eq('published', true).order('course_id').order('id'),
  sb.from('exam_results').select('exam_id,score,created_at').eq('user_id', u.id).order('created_at', { ascending: false }),
  loadCourses(u.id),
]);
root.removeAttribute('aria-busy');
if (error) { root.innerHTML = '<p class="msg err">مقدرناش نحمّل الامتحانات، جرّب تاني.</p>'; throw error; }
if (!ex?.length) { root.innerHTML = '<div class="card"><p class="empty">مفيش امتحانات متاحة دلوقتي.</p><a class="btn" href="/courses/">شوف الكورسات</a></div>'; throw new Error('empty'); }
const last = id => (rs.data || []).find(r => r.exam_id === id);
const open = e => !e.course_id || courses.find(c => c.id === e.course_id)?.owned || u.profile.is_admin;
const by = {}; ex.forEach(e => (by[e.courses?.title || 'امتحانات عامة'] ||= []).push(e));
root.innerHTML = Object.entries(by).map(([t, l]) => `<section class="group"><h2>${esc(t)}</h2><ul class="list">${l.map(e => { const r = last(e.id), ok = open(e); return `<li class="item">${icon(ok ? 'clock' : 'secure')}<span class="grow"><h3>${esc(e.title)}</h3>${e.description ? `<p class="muted" style="font-size:.9rem">${esc(e.description)}</p>` : ''}
 <span class="meta">${e.duration_min ? `<span class="chip">المدة: ${e.duration_min} دقيقة</span>` : ''}${e.total_marks ? `<span class="chip">الدرجة: ${e.total_marks}</span>` : ''}${r ? `<span class="chip ok">آخر نتيجة: ${r.score}${e.total_marks ? ' / ' + e.total_marks : ''}</span>` : ''}</span></span>
 ${ok ? `<button class="btn" data-id="${e.id}">ابدأ</button>` : `<a class="btn ghost" href="/pay/?course=${esc(e.courses?.slug)}">اشترك لتفتح</a>`}</li>`; }).join('')}</ul></section>`).join('');
root.onclick = async e => {
  const b = e.target.closest('[data-id]'); if (!b) return; const x = ex.find(v => v.id == b.dataset.id); b.disabled = true;
  const { data } = await sb.from('exam_links').select('url').eq('exam_id', x.id).maybeSingle(); b.disabled = false;
  if (!data?.url || !/^https:\/\//.test(data.url)) return toast('الامتحان ده لسه مش جاهز، هيتفتح قريب', 'err');
  if (confirm(`هتبدأ «${x.title}»${x.duration_min ? ` (${x.duration_min} دقيقة)` : ''}. جاهز؟`)) window.open(data.url, '_blank', 'noopener');
};
