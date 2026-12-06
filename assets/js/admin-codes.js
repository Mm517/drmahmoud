import { sb } from './supabase.js';
import { esc, toast } from './ui.js';
const rnd = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), b => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b % 32]).join('');
export async function mount(el) {
  const { data: courses } = await sb.from('courses').select('id,title').gt('price', 0);
  const { data: codes } = await sb.from('codes').select('*, courses(title)').order('used_at', { ascending: true, nullsFirst: true }).limit(200);
  el.innerHTML = `<form class="card stack" id="f"><h3>توليد أكواد</h3>
   <label>الكورس<select name="course_id">${(courses || []).map(c => `<option value="${c.id}">${esc(c.title)}</option>`).join('')}</select></label>
   <label>العدد<input name="n" type="number" min="1" max="100" value="10"></label><button class="btn">ولّد</button></form>
   <div class="table-scroll"><table><tr><th>الكود</th><th>الكورس</th><th>الحالة</th></tr>${(codes || []).map(c => `<tr><td dir="ltr">${c.code}</td><td>${esc(c.courses?.title)}</td><td>${c.used_by ? 'مستخدم' : 'متاح'}</td></tr>`).join('')}</table></div>`;
  el.querySelector('#f').onsubmit = async e => {
    e.preventDefault(); const d = Object.fromEntries(new FormData(e.target));
    const rows = Array.from({ length: +d.n }, () => ({ code: rnd(), course_id: +d.course_id }));
    const { error } = await sb.from('codes').insert(rows); error ? toast('حصلت مشكلة', 'err') : (toast('تم'), mount(el));
  };
}
