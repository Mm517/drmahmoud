import { needAdmin, adminBar } from './guard.js';
import { mountHeader, esc, toast, dateAr } from './ui.js';
import { sb } from './supabase.js';
await needAdmin(); await mountHeader();
document.getElementById('bar').innerHTML = adminBar();
const box = document.getElementById('rows'), st = document.getElementById('st'); let all = [], names = {}, cmap = {};
async function fetchAll() {
  const [r, s, c] = await Promise.all([sb.from('questions').select('*').order('created_at', { ascending: false }).limit(300), sb.rpc('admin_list_students'), sb.from('courses').select('id,title')]);
  if (r.error) { box.innerHTML = '<p class="msg err">مقدرناش نحمّل الأسئلة.</p>'; return; }
  names = Object.fromEntries((s.data || []).map(x => [x.id, x])); cmap = Object.fromEntries((c.data || []).map(x => [x.id, x.title])); all = r.data; draw();
}
function draw() {
  const rows = all.filter(q => !st.value || (st.value === 'done') === !!q.answer);
  box.innerHTML = rows.length ? `<ul class="list">${rows.map(q => { const n = names[q.user_id] || {}; return `<li class="qa"><div class="meta"><b>${esc(n.full_name || '—')}</b><small class="muted" dir="ltr">${esc(n.username || '')}</small>${q.course_id && cmap[q.course_id] ? `<span class="chip">${esc(cmap[q.course_id])}</span>` : ''}<span class="chip ${q.answer ? 'ok' : 'pending'}">${q.answer ? 'تم الرد' : 'بدون رد'}</span><small class="muted">${dateAr(q.created_at)}</small></div><p class="q">${esc(q.body)}</p>
  <form class="stack" data-id="${q.id}"><label class="sr" for="a${q.id}">الرد</label><textarea id="a${q.id}" name="answer" rows="3" maxlength="3000" required placeholder="اكتب الرد">${esc(q.answer || '')}</textarea><div class="row"><button class="btn sm">${q.answer ? 'تعديل الرد' : 'إرسال الرد'}</button><button type="button" class="btn danger sm" data-del="${q.id}">حذف</button></div></form></li>`; }).join('')}</ul>` : '<p class="empty">مفيش أسئلة.</p>';
}
st.onchange = draw;
box.onsubmit = async e => {
  e.preventDefault(); const id = +e.target.dataset.id, answer = new FormData(e.target).get('answer').trim(); if (!answer) return;
  const { error } = await sb.from('questions').update({ answer, answered_at: new Date().toISOString() }).eq('id', id);
  error ? toast('فشل إرسال الرد', 'err') : toast('تم إرسال الرد'); fetchAll();
};
box.onclick = async e => {
  const id = +e.target.dataset.del; if (!id || !confirm('تحذف السؤال ده؟')) return;
  const { error } = await sb.from('questions').delete().eq('id', id); error ? toast('فشل الحذف', 'err') : toast('تم الحذف'); fetchAll();
};
fetchAll();
