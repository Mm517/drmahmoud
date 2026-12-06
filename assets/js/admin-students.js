import { needAdmin, adminBar } from './guard.js';
import { mountHeader, esc, egp, toast, dateAr } from './ui.js';
import { sb } from './supabase.js';
import { say } from './api.js';
await needAdmin(); await mountHeader();
document.getElementById('bar').innerHTML = adminBar();
const box = document.getElementById('list'), q = document.getElementById('q'), dlg = document.getElementById('dlg'), body = document.getElementById('dbody');
const { data: courses } = await sb.from('courses').select('id,title').eq('published', true).order('id');
let all = [], cur = null, owned = [];
async function load() {
  box.setAttribute('aria-busy', 'true');
  const { data, error } = await sb.rpc('admin_list_students'); box.removeAttribute('aria-busy');
  if (error) { box.innerHTML = '<p class="msg err">مقدرناش نحمّل الطلاب.</p>'; return; }
  all = data.filter(s => !s.is_admin); if (cur) { cur = all.find(s => s.id === cur.id) || cur; if (dlg.open) fill(); } draw();
}
function draw() {
  const k = q.value.trim().toLowerCase(), rows = all.filter(s => !k || [s.full_name, s.username].some(v => String(v || '').toLowerCase().includes(k)));
  box.innerHTML = rows.length ? `<ul class="list">${rows.map(s => `<li class="item"><span class="grow"><h3>${esc(s.full_name || '—')} ${s.banned ? '<span class="chip rejected">موقوف</span>' : ''}</h3>
   <span class="meta"><span class="chip" dir="ltr">${esc(s.username)}</span><span class="chip">الرصيد: ${egp(s.balance)}</span><span class="chip ok">${s.courses_count} اشتراك</span></span></span>
   <button class="btn sm" data-id="${s.id}">إدارة</button></li>`).join('')}</ul>` : '<p class="empty">مفيش طلاب بالبحث ده.</p>';
}
function fill() {
  const s = cur;
  body.innerHTML = `<div class="dhead"><h2 id="dt">${esc(s.full_name || '—')}</h2><button class="btn ghost sm" data-close>إغلاق</button></div>
  <dl class="kv"><dt>اسم المستخدم</dt><dd dir="ltr" style="text-align:start">${esc(s.username)}</dd><dt>الصف</dt><dd>${s.grade === 'prep3' || !s.grade ? 'الصف الثالث الإعدادي' : esc(s.grade)}</dd><dt>الرصيد</dt><dd>${egp(s.balance)}</dd><dt>سجّل في</dt><dd>${dateAr(s.created_at)}</dd></dl>
  <div class="dsec"><h3>الاشتراكات</h3>${(courses || []).map(c => `<label class="sw"><input type="checkbox" data-c="${c.id}" ${owned.includes(c.id) ? 'checked' : ''}>${esc(c.title)}</label>`).join('')}</div>
  <form class="dsec stack" id="bf"><h3>شحن / خصم رصيد</h3><label>المبلغ (سالب للخصم)<input name="amount" type="number" step="1" required dir="ltr"></label><label>ملاحظة<input name="note" maxlength="120"></label><button class="btn">تنفيذ</button></form>
  <form class="dsec stack" id="pf"><h3>إعادة تعيين كلمة المرور</h3><label>كلمة المرور الجديدة<input name="pw" type="text" minlength="6" maxlength="72" required dir="ltr" autocomplete="off"></label><button class="btn ghost">تغيير كلمة المرور</button></form>
  <div class="dsec"><h3>الحساب</h3><button class="btn ${s.banned ? '' : 'danger'}" id="sus">${s.banned ? 'تفعيل الحساب' : 'إيقاف الحساب'}</button></div>`;
}
async function run(p, ok) { const { error } = await p; error ? toast(say(error), 'err') : (toast(ok), await load()); return !error; }
box.onclick = async e => { const id = e.target.dataset.id; if (!id) return; cur = all.find(r => r.id === id); owned = ((await sb.rpc('admin_user_courses', { p_user: id })).data || []).map(Number); fill(); dlg.showModal(); };
dlg.onclick = e => { if (e.target === dlg || e.target.closest('[data-close]')) dlg.close(); };
dlg.onchange = e => { const c = e.target.dataset.c; if (!c) return;
  run(sb.rpc('admin_set_enrollment', { p_user: cur.id, p_course: +c, p_on: e.target.checked }), e.target.checked ? 'تم تفعيل الاشتراك' : 'تم إلغاء الاشتراك').then(ok => { if (ok) owned = e.target.checked ? [...owned, +c] : owned.filter(x => x !== +c); }); };
dlg.onsubmit = async e => { e.preventDefault(); const f = new FormData(e.target);
  if (e.target.id === 'bf') { const a = Math.trunc(+f.get('amount')); if (!a) return toast('اكتب مبلغ صحيح', 'err'); if (await run(sb.rpc('admin_adjust_wallet', { p_user: cur.id, p_amount: a, p_note: f.get('note') || null }), 'تم تعديل الرصيد')) e.target.reset(); }
  if (e.target.id === 'pf') { if (await run(sb.rpc('admin_set_password', { p_user: cur.id, p_password: String(f.get('pw')) }), 'تم تغيير كلمة المرور')) e.target.reset(); } };
dlg.addEventListener('click', e => { if (e.target.id !== 'sus') return; const on = !cur.banned;
  if (confirm(on ? 'تأكيد إيقاف الحساب؟ الطالب مش هيقدر يدخل.' : 'تفعيل الحساب تاني؟')) run(sb.rpc('admin_set_ban', { p_user: cur.id, p_ban: on }), on ? 'تم إيقاف الحساب' : 'تم تفعيل الحساب'); });
q.oninput = () => { clearTimeout(q.t); q.t = setTimeout(draw, 250); }; load();
