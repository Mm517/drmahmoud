import { sb } from './supabase.js';
export async function user() { const { data } = await sb.auth.getSession(); return data.session?.user || null; }
export async function requireUser() { const u = await user(); if (!u) { location.href = '/login/'; throw new Error('redirect'); } return u; }
// create=true للتسجيل الجديد (للصف الثالث الإعدادي فقط). صفحة الدخول مبتعملش حسابات جديدة.
export const sendLink = (email, name, create = false) => sb.auth.signInWithOtp({ email, options: { emailRedirectTo: location.origin + '/home/', shouldCreateUser: create, data: create ? { full_name: name, grade: 'prep3' } : undefined } });
export async function signOut() { await sb.auth.signOut(); location.href = '/login/'; }
export async function isAdmin(u) { const { data } = await sb.from('profiles').select('is_admin').eq('id', u.id).maybeSingle(); return !!data?.is_admin; }
