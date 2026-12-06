import { needUser } from './guard.js';
import { mountHeader, esc, toast, icon } from './ui.js';
import { sb } from './supabase.js';
import { login, signOut } from './auth.js';
import { say } from './api.js';
const u = await needUser(); await mountHeader();
const uname = u.user_metadata?.username || (u.email || '').split('@')[0];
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
