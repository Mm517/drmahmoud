import { sb } from './supabase.js';
export async function user() { const { data } = await sb.auth.getSession(); return data.session?.user || null; }
export async function requireUser() { const u = await user(); if (!u) { location.href = '/login/'; throw new Error('redirect'); } return u; }
// دخول بدون إيميل: اسم مستخدم + كلمة مرور. الحساب بيتخزّن بإيميل داخلي ثابت (مفيش أي رسالة بتتبعت).
const DOMAIN = '@students.example.com';
export const toEmail = id => { id = String(id).trim().toLowerCase(); return id.includes('@') ? id : id + DOMAIN; }; // الأدمن ممكن يدخل بإيميله
export const login = (id, password) => sb.auth.signInWithPassword({ email: toEmail(id), password });
export async function registerStudent(username, name, password) {
  const { error } = await sb.rpc('register_student', { p_username: username, p_name: name, p_password: password });
  return error ? { error } : login(username, password);
}
export async function signOut() { await sb.auth.signOut(); location.href = '/login/'; }
export async function isAdmin(u) { const { data } = await sb.from('profiles').select('is_admin').eq('id', u.id).maybeSingle(); return !!data?.is_admin; }
