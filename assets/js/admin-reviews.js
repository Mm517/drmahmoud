import { sb } from './supabase.js';
import { esc, toast } from './ui.js';
// مراجعة التقييمات: قبول أو حذف
export async function mount(el) {
  const { data, error } = await sb.from('reviews').select('*').order('approved').order('created_at', { ascending: false });
  if (error) { el.innerHTML = '<p class="msg err">جدول التقييمات غير موجود. شغّل ملف supabase/update-v2.sql.</p>'; return; }
  el.innerHTML = data.length ? `<div class="table-scroll"><table><tr><th>الاسم</th><th>النجوم</th><th>التعليق</th><th>الحالة</th><th></th></tr>${data.map(r => `<tr>
    <td>${esc(r.name)}</td><td>${r.rating}/5</td><td>${esc(r.comment)}</td><td>${r.approved ? 'منشور' : 'بانتظار الموافقة'}</td>
    <td>${r.approved ? '' : `<button class="btn sm" data-ok="${r.id}">قبول</button> `}<button class="btn danger sm" data-del="${r.id}">حذف</button></td></tr>`).join('')}</table></div>` : '<p class="empty">لا توجد تقييمات بعد.</p>';
  el.onclick = async e => {
    const t = e.target; let err;
    if (t.dataset.ok) err = (await sb.from('reviews').update({ approved: true }).eq('id', t.dataset.ok)).error;
    else if (t.dataset.del && confirm('حذف هذا التقييم؟')) err = (await sb.from('reviews').delete().eq('id', t.dataset.del)).error;
    else return; err ? toast('حصلت مشكلة', 'err') : (toast('تم'), mount(el));
  };
}
