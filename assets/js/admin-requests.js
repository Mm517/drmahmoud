import { sb } from './supabase.js';
import { esc, toast } from './ui.js';
export async function mount(el) {
  const { data } = await sb.from('payment_requests').select('*, courses(title)').eq('status', 'pending').order('created_at');
  const rows = await Promise.all((data || []).map(async r => ({ ...r, url: (await sb.storage.from('receipts').createSignedUrl(r.receipt_path, 600)).data?.signedUrl })));
  el.innerHTML = rows.length ? `<div class="table-scroll"><table><tr><th>الكورس</th><th>التاريخ</th><th>الصورة</th><th></th></tr>${rows.map(r => `<tr><td>${esc(r.courses?.title)}</td><td>${new Date(r.created_at).toLocaleDateString('ar-EG')}</td><td><a href="${r.url}" target="_blank" rel="noopener">فتح</a></td><td><button class="btn sm" data-ok="${r.id}">قبول</button> <button class="btn danger sm" data-no="${r.id}">رفض</button></td></tr>`).join('')}</table></div>` : '<p class="empty">مفيش طلبات معلّقة.</p>';
  el.onclick = async e => {
    const t = e.target; let err;
    if (t.dataset.ok) err = (await sb.rpc('approve_request', { p_id: +t.dataset.ok })).error;
    else if (t.dataset.no) err = (await sb.from('payment_requests').update({ status: 'rejected' }).eq('id', t.dataset.no)).error;
    else return; err ? toast('حصلت مشكلة', 'err') : (toast('تم'), mount(el));
  };
}
