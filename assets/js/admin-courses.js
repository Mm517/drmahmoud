import { sb } from './supabase.js';
import { esc, toast } from './ui.js';
export async function mount(el) {
  const { data } = await sb.from('courses').select('*').order('id');
  el.innerHTML = `<form class="card stack" id="f"><h3>كورس جديد</h3>
   <label>الاسم<input name="title" required></label><label>الرابط (إنجليزي)<input name="slug" required pattern="[a-z0-9-]+"></label>
   <label>المادة<select name="subject"><option>أحياء</option><option>علوم</option><option>نبات</option></select></label>
   <label>الصف<input name="grade"></label><label>السعر بالجنيه (0 = مجاني)<input name="price" type="number" min="0" value="0"></label>
   <label>وصف<textarea name="description"></textarea></label><button class="btn">حفظ</button></form>
   <div class="table-scroll"><table><tr><th>الكورس</th><th>الرابط</th><th>السعر</th><th></th></tr>${(data || []).map(c => `<tr><td>${esc(c.title)}</td><td>${esc(c.slug)}</td><td>${c.price}</td><td><button class="btn danger sm" data-del="${c.id}">حذف</button></td></tr>`).join('')}</table></div>`;
  el.querySelector('#f').onsubmit = async e => { e.preventDefault(); const { error } = await sb.from('courses').insert(Object.fromEntries(new FormData(e.target))); error ? toast('حصلت مشكلة', 'err') : (toast('تم'), mount(el)); };
  el.onclick = async e => { const id = e.target.dataset.del; if (id && confirm('تحذف الكورس وكل دروسه؟')) { await sb.from('courses').delete().eq('id', id); mount(el); } };
}
