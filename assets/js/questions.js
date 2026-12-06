import { needUser } from './guard.js';
import { mountHeader, esc, toast, dateAr } from './ui.js';
import { sb } from './supabase.js';
const u = await needUser(); await mountHeader();
const box = document.getElementById('mine'), sel = document.getElementById('course');
const cs = await sb.from('courses').select('id,title').order('id'); const cmap = Object.fromEntries((cs.data || []).map(c => [c.id, c.title]));
sel.insertAdjacentHTML('beforeend', (cs.data || []).map(c => `<option value="${c.id}">${esc(c.title)}</option>`).join(''));
async function load() {
  const { data, error } = await sb.from('questions').select('*').eq('user_id', u.id).order('created_at', { ascending: false });
  if (error) { box.innerHTML = '<p class="msg err">مقدرناش نحمّل أسئلتك.</p>'; return; }
  box.innerHTML = data.length ? `<ul class="list">${data.map(q => `<li class="qa"><div class="meta"><span class="chip ${q.answer ? 'ok' : 'pending'}">${q.answer ? 'تم الرد' : 'في انتظار الرد'}</span>${q.course_id && cmap[q.course_id] ? `<span class="chip">${esc(cmap[q.course_id])}</span>` : ''}<small class="muted">${dateAr(q.created_at)}</small></div><p class="q">${esc(q.body)}</p>${q.answer ? `<div class="a"><b>رد الدكتور:</b><p>${esc(q.answer)}</p></div>` : ''}</li>`).join('')}</ul>` : '<p class="empty">لسه مبعتّش أي سؤال.</p>';
}
document.getElementById('ask').onsubmit = async e => {
  e.preventDefault(); const f = new FormData(e.target), b = e.submitter; b.disabled = true;
  const { error } = await sb.from('questions').insert({ user_id: u.id, course_id: f.get('course') ? +f.get('course') : null, body: String(f.get('body')).trim() });
  b.disabled = false; if (error) return toast('مقدرناش نبعت السؤال، جرّب تاني', 'err');
  e.target.reset(); toast('وصل سؤالك للدكتور'); load();
};
load();
