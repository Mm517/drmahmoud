import { needUser } from './guard.js';
import { mountHeader, esc, egp, toast } from './ui.js';
import { sb } from './supabase.js';
import { loadCourses, say } from './api.js';
import { PAYMENT_METHODS } from './config.js';
const u = await needUser(); await mountHeader();
const list = (await loadCourses(u.id)).filter(c => c.db && c.price > 0 && !c.owned);
const app = document.getElementById('app'); app.removeAttribute('aria-busy');
if (!list.length) { app.innerHTML = '<div class="card"><p class="empty">مفيش كورسات متاحة للاشتراك دلوقتي (يا إنت مشترك في الكل، يا الكورسات لسه هتتفتح).</p><a class="btn" href="/courses/">الكورسات</a></div>'; throw new Error('none'); }
const pre = new URLSearchParams(location.search).get('course');
const sel = document.getElementById('course'), price = document.getElementById('price');
sel.innerHTML = list.map(c => `<option value="${c.id}" ${c.slug === pre ? 'selected' : ''}>${esc(c.title)}</option>`).join('');
const sync = () => price.textContent = egp(list.find(c => c.id == sel.value)?.price); sel.onchange = sync; sync();
document.getElementById('m').innerHTML = PAYMENT_METHODS.map((m, i) => `<label class="method"><input type="radio" name="method" value="${m.id}" ${i ? '' : 'checked'}><span class="box"><img src="${m.img}" alt="" width="64" height="64"><b>${esc(m.name)}</b><small>${esc(m.number)}</small></span></label>`).join('');
document.getElementById('rcpt').onsubmit = async e => {
  e.preventDefault(); const f = new FormData(e.target), file = f.get('file'), b = e.submitter, c = list.find(x => x.id == f.get('course'));
  if (!file?.size || !file.type.startsWith('image/')) return toast('ارفع صورة الإيصال (صورة فقط)', 'err');
  if (file.size > 6e6) return toast('الصورة كبيرة، الحد الأقصى 6 ميجا', 'err');
  b.disabled = true; const path = `${u.id}/${Date.now()}-${file.name.replace(/[^\w.]/g, '_')}`;
  const up = await sb.storage.from('receipts').upload(path, file);
  if (up.error) { b.disabled = false; return toast('فشل رفع الصورة، جرّب تاني', 'err'); }
  const { error } = await sb.from('payment_requests').insert({ kind: 'course', course_id: c.id, amount: c.price, method: f.get('method'), receipt_path: path });
  b.disabled = false; if (error) return toast('حصلت مشكلة في إرسال الطلب', 'err');
  e.target.reset(); sync(); toast('وصلنا الإيصال، هيتراجع وتتفعل الدروس');
};
document.getElementById('code').onsubmit = async e => {
  e.preventDefault(); const { error } = await sb.rpc('redeem_code', { p_code: new FormData(e.target).get('code') });
  if (error) return toast(say(error), 'err'); toast('تم تفعيل الكود 🎉'); setTimeout(() => location.href = '/courses/', 900);
};
