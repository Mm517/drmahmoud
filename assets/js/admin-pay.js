import { needAdmin, adminBar } from './guard.js';
import { mountHeader, esc, egp, toast, dateAr } from './ui.js';
import { sb } from './supabase.js';
import { say } from './api.js';
import { PAYMENT_METHODS } from './config.js';
await needAdmin(); await mountHeader();
document.getElementById('bar').innerHTML = adminBar();
const box = document.getElementById('rows'), st = document.getElementById('st'), q = document.getElementById('q'), lb = document.getElementById('lb');
const LBL = { pending: 'قيد المراجعة', approved: 'مقبول', rejected: 'مرفوض' };
let all = [], names = {};
async function fetchAll() {
  box.setAttribute('aria-busy', 'true');
  const [r, s] = await Promise.all([sb.from('payment_requests').select('*, courses(title)').order('created_at', { ascending: false }).limit(300), sb.rpc('admin_list_students')]);
  box.removeAttribute('aria-busy');
  if (r.error) { box.innerHTML = '<p class="msg err">مقدرناش نحمّل الطلبات.</p>'; return; }
  names = Object.fromEntries((s.data || []).map(x => [x.id, x])); all = r.data; draw();
}
async function draw() {
  const k = q.value.trim().toLowerCase();
  const rows = all.filter(r => (!st.value || r.status === st.value) && (!k || [names[r.user_id]?.full_name, names[r.user_id]?.username, r.courses?.title].some(v => String(v || '').toLowerCase().includes(k))))
    .sort((a, b) => (b.status === 'pending') - (a.status === 'pending'));
  if (!rows.length) { box.innerHTML = '<p class="empty">مفيش طلبات بالفلتر ده.</p>'; return; }
  const urls = (await sb.storage.from('receipts').createSignedUrls(rows.map(r => r.receipt_path), 1800)).data || [];
  const url = p => urls.find(x => x.path === p)?.signedUrl || '';
  box.innerHTML = `<div class="table-scroll"><table><tr><th>الإيصال</th><th>الطالب</th><th>الطلب</th><th>المبلغ</th><th>التاريخ</th><th>الحالة</th><th></th></tr>${rows.map(r => { const n = names[r.user_id] || {}, u = url(r.receipt_path); return `<tr>
   <td>${u ? `<button type="button" class="thumb" data-img="${esc(u)}" aria-label="تكبير صورة الإيصال" style="background:center/cover url('${esc(u)}')"></button>` : '—'}</td>
   <td>${esc(n.full_name || '—')}<br><small class="muted" dir="ltr">${esc(n.username || '')}</small></td>
   <td>${r.kind === 'topup' ? 'شحن رصيد' : esc(r.courses?.title || '—')}<br><small class="muted">${esc(PAYMENT_METHODS.find(m => m.id === r.method)?.name || r.method || '')}</small></td>
   <td>${r.amount ? egp(r.amount) : '—'}</td><td>${dateAr(r.created_at)}</td><td><span class="chip ${r.status === 'approved' ? 'ok' : r.status}">${LBL[r.status]}</span>${r.note ? `<br><small class="muted">${esc(r.note)}</small>` : ''}</td>
   <td>${r.status === 'pending' ? `<button class="btn sm" data-ok="${r.id}">قبول</button><button class="btn danger sm" data-no="${r.id}">رفض</button>` : ''}</td></tr>`; }).join('')}</table></div>`;
}
box.onclick = async e => {
  const t = e.target.closest('button'); if (!t) return;
  if (t.dataset.img) { lb.querySelector('img').src = t.dataset.img; return lb.showModal(); }
  const id = +(t.dataset.ok || t.dataset.no); if (!id) return; let note = null;
  if (t.dataset.no) { note = prompt('سبب الرفض (اختياري)'); if (note === null) return; }
  t.disabled = true;
  const { error } = t.dataset.ok ? await sb.rpc('approve_request', { p_id: id }) : await sb.rpc('reject_request', { p_id: id, p_note: note || null });
  error ? toast(say(error), 'err') : toast(t.dataset.ok ? 'تم قبول الطلب' : 'تم رفض الطلب'); fetchAll();
};
lb.onclick = e => { if (e.target === lb || e.target.closest('[data-close]')) lb.close(); };
q.oninput = () => { clearTimeout(q.t); q.t = setTimeout(draw, 250); }; st.onchange = draw; fetchAll();
