import { needUser } from './guard.js';
import { mountHeader, esc, toast, icon, egp, dateAr } from './ui.js';
import { sb } from './supabase.js';
import { login, signOut } from './auth.js';
import { say, loadCourses, lessonUrl } from './api.js';
const u = await needUser(); await mountHeader();
const uname = u.user_metadata?.username || (u.email || '').split('@')[0];
document.getElementById('pname').textContent = u.profile.full_name || u.user_metadata?.full_name || 'حسابي';
document.getElementById('profile').innerHTML = `<dl class="kv"><dt>الاسم</dt><dd>${esc(u.profile.full_name || u.user_metadata?.full_name || '—')}</dd><dt>اسم المستخدم</dt><dd dir="ltr" style="text-align:start">${esc(uname)}</dd><dt>الصف</dt><dd>${u.profile.grade === 'prep3' || !u.profile.grade ? 'الصف الثالث الإعدادي' : esc(u.profile.grade)}</dd></dl>`;
document.getElementById('pw').onsubmit = async e => {
  e.preventDefault(); const f = new FormData(e.target), cur = f.get('cur'), n = f.get('new'), b = e.submitter; 
  if (n.length < 6) return toast('كلمة المرور الجديدة لازم تكون 6 حروف على الأقل', 'err');
  if (n !== f.get('new2')) return toast('كلمتين المرور مش متطابقين', 'err');
  b.disabled = true;
  const chk = await login(uname, cur); // نتأكد من كلمة المرور الحالية
  if (chk.error) { b.disabled = false; return toast('كلمة المرور الحالية غلط', 'err'); }
  const { error } = await sb.auth.updateUser({ password: n }); b.disabled = false;
  if (error) return toast(say(error, 'معرفناش نغيّر كلمة المرور، جرّب تاني'), 'err');
  e.target.reset(); toast('تم تغيير كلمة المرور');
};
document.getElementById('logout').onclick = signOut;

// ---- الصورة ----
const av = document.getElementById('av'), pub = p => sb.storage.from('avatars').getPublicUrl(p).data.publicUrl;
av.onload = () => av.classList.remove('sk'); av.onerror = () => { av.onerror = null; av.src = '/assets/img/student-avatar.jpg'; };
av.src = u.profile.avatar_url ? pub(u.profile.avatar_url) + '?v=' + encodeURIComponent(u.profile.avatar_url) : '/assets/img/student-avatar.jpg';
document.getElementById('avf').onchange = async e => {
  const f = e.target.files[0]; if (!f) return;
  if (!/^image\/(jpeg|png|webp)$/.test(f.type)) return toast('ارفع صورة JPG أو PNG أو WebP', 'err');
  if (f.size > 2e6) return toast('الصورة كبيرة، الحد الأقصى 2 ميجا', 'err');
  const path = `${u.id}/avatar-${Date.now()}.${f.type.split('/')[1].replace('jpeg', 'jpg')}`;
  const up = await sb.storage.from('avatars').upload(path, f, { contentType: f.type });
  if (up.error) return toast('فشل رفع الصورة، جرّب تاني', 'err');
  const { error } = await sb.rpc('set_avatar', { p_path: path });
  if (error) return toast('معرفناش نحفظ الصورة', 'err');
  const old = u.profile.avatar_url; u.profile.avatar_url = path; av.src = pub(path); toast('تم تغيير الصورة');
  if (old) sb.storage.from('avatars').remove([old]);
};
// ---- كورساتي ودروسي ونتايجي ----
const [courses, rs, ex] = await Promise.all([
  loadCourses(u.id),
  sb.from('exam_results').select('exam_id,score,created_at').eq('user_id', u.id).order('created_at', { ascending: false }),
  sb.from('exams').select('id,title,total_marks,courses(title)'),
]);
const mine = courses.filter(c => c.db && c.owned);
document.getElementById('my-courses').innerHTML = mine.length ? `<div class="cards">${mine.map(c => `<a class="c-card" href="/courses/${esc(c.slug)}/" style="text-decoration:none;color:inherit"><div class="c-cover"><img src="${c.img}" alt="" loading="lazy"></div><div class="c-body"><h3>${esc(c.title)}</h3><div class="c-foot"><span class="chip">${esc(c.unit)}</span><span class="chip ok">${c.price ? 'مشترك' : 'مجاني'}</span><span class="chip">${c.lessons.length} درس</span></div></div></a>`).join('')}</div>` : '<div class="card"><p class="empty">لسه مش مشترك في أي كورس.</p><a class="btn" href="/courses/">شوف الكورسات</a></div>';
const ls = courses.filter(c => c.db && (c.owned || c.lessons.some(l => l.is_free)));
document.getElementById('my-lessons').innerHTML = ls.some(c => c.lessons.length) ? ls.map(c => { const open = c.lessons.filter(l => c.owned || l.is_free); return open.length ? `<section class="group"><h3>${esc(c.title)}</h3><ul class="list">${open.map(l => `<li><a class="item" href="${lessonUrl(c.slug, l.id)}">${icon('abc')}<span class="grow"><h3>${esc(l.title)}</h3></span>${l.is_free && c.price ? '<span class="chip ok">مجاني</span>' : ''}</a></li>`).join('')}</ul></section>` : ''; }).join('') : '<p class="empty">مفيش دروس متاحة ليك لسه.</p>';
const exm = Object.fromEntries((ex.data || []).map(x => [x.id, x]));
document.getElementById('my-results').innerHTML = rs.data?.length ? `<div class="table-scroll"><table><tr><th>الامتحان</th><th>الكورس</th><th>الدرجة</th><th>التاريخ</th></tr>${rs.data.map(r => { const x = exm[r.exam_id] || {}; return `<tr><td>${esc(x.title || '—')}</td><td>${esc(x.courses?.title || '—')}</td><td><b>${r.score}${x.total_marks ? ' / ' + x.total_marks : ''}</b></td><td>${dateAr(r.created_at)}</td></tr>`; }).join('')}</table></div>` : '<p class="empty">مفيش نتايج لسه. نتايجك هتظهر هنا بعد ما الدكتور يسجّلها.</p>';
