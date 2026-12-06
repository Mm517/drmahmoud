// حماية الصفحات: غير المسجل -> /login/ ، وغير الأدمن -> /home/
import { sb } from './supabase.js';
import { user } from './auth.js';
const never = () => new Promise(() => {});
export async function needUser() {
  const u = await user(); if (!u) { location.replace('/login/'); await never(); }
  const { data } = await sb.from('profiles').select('*').eq('id', u.id).maybeSingle();
  u.profile = data || {}; return u;
}
export async function needAdmin() {
  const u = await needUser(); if (!u.profile.is_admin) { location.replace('/home/'); await never(); } return u;
}
const ADMIN = [['/stuff/admin/', 'لوحة الإدارة'], ['/stuff/admin/paing-request/', 'طلبات الدفع'], ['/stuff/admin/student-managment/', 'إدارة الطلاب'], ['/stuff/admin/questions/', 'أسئلة الطلاب'], ['/stuff/coursesandlessons-managment/', 'الكورسات والدروس']];
export const adminBar = () => `<nav class="adminbar" aria-label="أقسام الإدارة">${ADMIN.map(([h, t]) => `<a class="btn ghost sm" href="${h}"${location.pathname === h ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>`;
