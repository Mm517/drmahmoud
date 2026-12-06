import { sb } from './supabase.js';
import { esc, toast } from './ui.js';
import { downloadLesson } from './lesson-template.js';
export async function mount(el) {
  const { data: courses } = await sb.from('courses').select('id,slug,title').order('id');
  const { data: ls } = await sb.from('lessons').select('id,title,is_free,course_id').order('id', { ascending: false });
  const slug = id => courses.find(c => c.id === id)?.slug;
  el.innerHTML = `<form class="card stack" id="f"><h3>درس جديد</h3>
   <label>الكورس<select name="course_id">${(courses || []).map(c => `<option value="${c.id}">${esc(c.title)}</option>`).join('')}</select></label>
   <label>عنوان الدرس<input name="title" required></label><label>الترتيب<input name="position" type="number" value="0"></label>
   <label>صورة الدرس (اختياري — لو سبتها فاضية هتظهر أيقونة)<input name="image" type="file" accept="image/*"></label>
   <label>أو رابط صورة<input name="image_url" type="url" dir="ltr" placeholder="https://..."></label>
   <label><span><input type="checkbox" name="is_free" style="width:auto"> درس مجاني</span></label>
   <label>رابط الفيديو (يوتيوب)<input name="video_url"></label><label>شرح مكتوب (HTML)<textarea name="notes_html"></textarea></label>
   <button class="btn">حفظ ونزّل ملف الدرس</button></form>
   <p class="msg">بعد الحفظ هينزل ملف index.html، حطه في: courses/اسم-الكورس/lessons/رقم-الدرس/</p>
   <div class="table-scroll"><table><tr><th>رقم</th><th>الدرس</th><th></th></tr>${(ls || []).map(l => `<tr><td>${l.id}</td><td>${esc(l.title)}${l.is_free ? ' (مجاني)' : ''}</td><td><button class="btn ghost sm" data-dl="${l.id}" data-c="${l.course_id}">تنزيل الملف</button> <button class="btn danger sm" data-del="${l.id}">حذف</button></td></tr>`).join('')}</table></div>`;
  el.querySelector('#f').onsubmit = async e => {
    e.preventDefault(); const d = Object.fromEntries(new FormData(e.target));
    let image_url = (d.image_url || '').trim() || null; const img = d.image;
    if (img?.size) {
      if (!img.type.startsWith('image/') || img.size > 4e6) return toast('الصورة لازم تكون صورة وأقل من 4 ميجا', 'err');
      const path = `${Date.now()}-${img.name.replace(/[^\w.]/g, '_')}`, up = await sb.storage.from('lesson-images').upload(path, img);
      if (up.error) return toast('رفع الصورة فشل (شغّل Migration v3 في Supabase)', 'err');
      image_url = sb.storage.from('lesson-images').getPublicUrl(path).data.publicUrl;
    }
    const row = { course_id: +d.course_id, title: d.title, position: +d.position, is_free: !!d.is_free }; if (image_url) row.image_url = image_url;
    const { data: l, error } = await sb.from('lessons').insert(row).select().single();
    if (error) return toast('حصلت مشكلة', 'err');
    await sb.from('lesson_media').insert({ lesson_id: l.id, video_url: d.video_url || null, notes_html: d.notes_html || null });
    downloadLesson(l.id, slug(l.course_id)); toast('تم'); mount(el);
  };
  el.onclick = async e => {
    const t = e.target; if (t.dataset.dl) downloadLesson(t.dataset.dl, slug(+t.dataset.c));
    if (t.dataset.del && confirm('تحذف الدرس؟')) { await sb.from('lessons').delete().eq('id', t.dataset.del); mount(el); }
  };
}
