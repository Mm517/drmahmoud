import { sb } from './supabase.js';
import { esc, toast } from './ui.js';
// اشتراك بكود أو برفع صورة التحويل
export function renderPaywall(el, course, uid) {
  el.innerHTML = `<h2>الدرس ده للمشتركين في «${esc(course.title)}»</h2><p>سعر الكورس ${esc(course.price)} جنيه. اشترك بكود، أو حوّل المبلغ وارفع صورة التحويل.</p>
  <div class="paywall">
   <form class="card stack" id="f-code"><h3>عندي كود</h3><label>الكود<input name="code" required autocomplete="off"></label><button class="btn">فعّل الكود</button></form>
   <form class="card stack" id="f-pay"><h3>صورة التحويل</h3><label>الصورة<input type="file" name="file" accept="image/*" required></label><button class="btn">ابعت للمراجعة</button></form>
  </div>`;
  el.querySelector('#f-code').onsubmit = async e => {
    e.preventDefault();
    const { error } = await sb.rpc('redeem_code', { p_code: new FormData(e.target).get('code') });
    if (error) return toast('الكود غلط أو اتستخدم قبل كده', 'err');
    toast('تم الاشتراك'); setTimeout(() => location.reload(), 700);
  };
  el.querySelector('#f-pay').onsubmit = async e => {
    e.preventDefault();
    const f = new FormData(e.target).get('file'); const path = `${uid}/${Date.now()}-${f.name.replace(/[^\w.]/g, '_')}`;
    const up = await sb.storage.from('receipts').upload(path, f);
    if (up.error) return toast('فشل رفع الصورة، جرّب تاني', 'err');
    const { error } = await sb.from('payment_requests').insert({ course_id: course.id, receipt_path: path });
    toast(error ? 'حصلت مشكلة في الإرسال' : 'وصلنا التحويل، هيتراجع وتتفعل الدروس', error ? 'err' : 'ok'); if (!error) e.target.reset();
  };
}
