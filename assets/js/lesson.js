import { requireUser } from './auth.js';
import { mountHeader, esc } from './ui.js';
import { getLesson, getMedia } from './courses.js';
import { renderPaywall } from './paywall.js';
import { mountPlayer } from './player.js';
import { sb } from './supabase.js';
const u = await requireUser(); await mountHeader();
const prof = (await sb.from('profiles').select('full_name').eq('id', u.id).maybeSingle()).data;
const who = [prof?.full_name || u.user_metadata?.full_name, u.user_metadata?.username || (u.email || '').split('@')[0]].filter(Boolean).join(' • ');
const root = document.getElementById('lesson-root'), id = +(document.querySelector('main').dataset.lesson || location.pathname.match(/\/lessons\/(\d+)/)?.[1]);
const { data: l } = await getLesson(id);
if (!l) { root.innerHTML = '<p class="empty">الدرس ده مش موجود.</p>'; throw new Error('nf'); }
document.title = l.title;
root.innerHTML = `<p><a href="/courses/">كل الكورسات</a> / <a href="/courses/${esc(l.courses.slug)}/">${esc(l.courses.title)}</a></p><h1>${esc(l.title)}</h1><div id="body"></div>`;
const body = document.getElementById('body'), { data: m } = await getMedia(id); // الـ RLS بترجّع بيانات بس لو عنده صلاحية
if (!m) renderPaywall(body, l.courses, u.id);
else {
  body.innerHTML = (m.video_url ? '<div id="player"></div>' : '') + (m.notes_html ? `<div class="notes">${m.notes_html}</div>` : '');
  if (m.video_url) mountPlayer(document.getElementById('player'), { url: m.video_url, name: who }).catch(() => { document.getElementById('player').innerHTML = '<p class="msg err">مقدرناش نشغّل الفيديو، حدّث الصفحة وجرّب تاني.</p>'; });
}
