import { needUser } from './guard.js';
import { mountHeader, esc, egp, toast, dateAr } from './ui.js';
import { sb } from './supabase.js';
import { loadCourses, say } from './api.js';
import { PAYMENT_METHODS } from './config.js';
const u = await needUser(); await mountHeader();
const TYPE = { topup: 'شحن رصيد', purchase: 'شراء كورس', admin_credit: 'إضافة من الإدارة', admin_debit: 'خصم من الإدارة' };
async function load() {
  const [w, tx, rq, courses] = await Promise.all([
    sb.from('wallets').select('balance').eq('user_id', u.id).maybeSingle(),
    sb.from('wallet_transactions').select('*').eq('user_id', u.id).order('created_at', { ascending: false }).limit(50),
    sb.from('payment_requests').select('id,amount,method,status,created_at').eq('user_id', u.id).eq('kind', 'topup').order('created_at', { ascending: false }).limit(10),
    loadCourses(u.id),
  ]);
  const bal = w.data?.balance || 0;
  document.getElementById('bal').textContent = egp(bal);
  const buyable = courses.filter(c => c.db && c.price > 0 && !c.owned);
  document.getElementById('buy').innerHTML = buyable.length ? `<label>الكورس<select name="course">${buyable.map(c => `<option value="${c.id}" data-p="${c.price}">${esc(c.title)} — ${egp(c.price)}</option>`).join('')}</select></label><button class="btn">اشترك من الرصيد</button>` : '<p class="empty">إنت مشترك في كل الكورسات المتاحة 🎉</p>';
  document.getElementById('hist').innerHTML = tx.data?.length ? `<div class="table-scroll"><table><tr><th>العملية</th><th>المبلغ</th><th>التاريخ</th></tr>${tx.data.map(t => `<tr><td>${esc(TYPE[t.type] || t.type)}<br><small class="muted">${esc(t.note || '')}</small></td><td class="${t.amount > 0 ? 'pos' : 'neg'}" dir="ltr" style="text-align:start">${t.amount > 0 ? '+' : ''}${t.amount}</td><td>${dateAr(t.created_at)}</td></tr>`).join('')}</table></div>` : '<p class="empty">مفيش عمليات لسه.</p>';
  document.getElementById('reqs').innerHTML = rq.data?.length ? `<h3 style="margin:1rem 0 .4rem">طلبات الشحن</h3><ul class="list">${rq.data.map(r => `<li class="item"><span class="grow">${egp(r.amount)} — ${esc(PAYMENT_METHODS.find(m => m.id === r.method)?.name || r.method || '')}<br><small class="muted">${dateAr(r.created_at)}</small></span><span class="chip ${r.status === 'approved' ? 'ok' : r.status}">${{ pending: 'قيد المراجعة', approved: 'تم القبول', rejected: 'مرفوض' }[r.status]}</span></li>`).join('')}</ul>` : '';
}
document.getElementById('m').innerHTML = PAYMENT_METHODS.map((m, i) => `<label class="method"><input type="radio" name="method" value="${m.id}" ${i ? '' : 'checked'}><span class="box"><img src="${m.img}" alt="" width="64" height="64"><b>${esc(m.name)}</b><small>${esc(m.number)}</small></span></label>`).join('');
const payto = document.getElementById('payto'), amt = document.getElementById('amount'), fileIn = document.getElementById('file'), prev = document.getElementById('prev');
const showTo = () => { const m = PAYMENT_METHODS.find(x => x.id === new FormData(document.getElementById('top')).get('method')); payto.innerHTML = m ? `<span>حوّل على: <b>${esc(m.name)}</b></span><code dir="ltr">${esc(m.number)}</code><button type="button" class="btn ghost sm" id="cp">نسخ الرقم</button>` : ''; };
document.getElementById('m').onchange = showTo; showTo();
payto.onclick = async e => { if (e.target.id !== 'cp') return; const m = PAYMENT_METHODS.find(x => x.id === new FormData(document.getElementById('top')).get('method')); try { await navigator.clipboard.writeText(m.number); toast('تم نسخ الرقم'); } catch { toast('انسخ الرقم يدويًا', 'err'); } };
document.getElementById('presets').innerHTML = [50, 100, 200, 500, 1000].map(n => `<button type="button" class="btn ghost sm" data-n="${n}">${n}</button>`).join('');
document.getElementById('presets').onclick = e => { if (e.target.dataset.n) { amt.value = e.target.dataset.n; amt.focus(); } };
fileIn.onchange = () => { const f = fileIn.files[0]; if (prev.src) URL.revokeObjectURL(prev.src); if (f && f.type.startsWith('image/')) { prev.src = URL.createObjectURL(f); prev.hidden = false; } else { prev.hidden = true; prev.removeAttribute('src'); } };
document.getElementById('top').onsubmit = async e => {
  e.preventDefault(); const f = new FormData(e.target), file = f.get('file'), amount = +f.get('amount'), b = e.submitter;
  if (!PAYMENT_METHODS.some(m => m.id === f.get('method'))) return toast('اختار طريقة الدفع', 'err');
  if (!(amount >= 1 && amount <= 100000)) return toast('اكتب مبلغ صحيح', 'err');
  if (!file?.size || !file.type.startsWith('image/')) return toast('ارفع صورة التحويل (صورة فقط)', 'err');
  if (file.size > 6e6) return toast('الصورة كبيرة، الحد الأقصى 6 ميجا', 'err');
  b.disabled = true; const path = `${u.id}/${Date.now()}-${file.name.replace(/[^\w.]/g, '_')}`;
  const up = await sb.storage.from('receipts').upload(path, file);
  if (up.error) { b.disabled = false; return toast('فشل رفع الصورة، جرّب تاني', 'err'); }
  const { error } = await sb.from('payment_requests').insert({ kind: 'topup', amount, method: f.get('method'), receipt_path: path });
  b.disabled = false; if (error) return toast('حصلت مشكلة في إرسال الطلب', 'err');
  e.target.reset(); prev.hidden = true; showTo(); toast('وصلنا طلب الشحن، هيتراجع ويتضاف الرصيد'); load();
};
document.getElementById('buy').onsubmit = async e => {
  e.preventDefault(); const s = e.target.course, o = s.selectedOptions[0];
  if (!confirm(`هتشترك في «${o.textContent.split(' — ')[0]}» بـ ${egp(o.dataset.p)}؟`)) return;
  const { error } = await sb.rpc('buy_course_with_wallet', { p_course: +s.value });
  error ? toast(say(error), 'err') : (toast('تم الاشتراك بنجاح 🎉'), load());
};
await load(); document.getElementById('app').removeAttribute('aria-busy');
