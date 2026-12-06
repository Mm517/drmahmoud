import { sb } from './supabase.js';
export async function user() { const { data } = await sb.auth.getSession(); return data.session?.user || null; }
export async function requireUser() { const u = await user(); if (!u) { location.href = '/login/'; throw new Error('redirect'); } return u; }
export const isGuest = () => { try { return localStorage.getItem('guest') === '1'; } catch { return false; } };
export const setGuest = on => { try { on ? localStorage.setItem('guest', '1') : localStorage.removeItem('guest'); } catch {} };
export const signIn = (email, password) => sb.auth.signInWithPassword({ email, password });
export const forgot = email => sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + '/reset/' });
export const setPassword = password => sb.auth.updateUser({ password });
export async function signUp(email, password, name) {
  const r = await sb.auth.signUp({ email, password, options: { emailRedirectTo: location.origin + '/login/', data: { full_name: name } } });
  if (!r.error && r.data.user && r.data.user.identities?.length === 0) r.error = { code: 'user_already_exists' }; // إيميل مسجل سابقًا
  return r;
}
export async function signOut() { await sb.auth.signOut(); setGuest(false); location.href = '/'; }
export async function isAdmin(u) { const { data } = await sb.from('profiles').select('is_admin').eq('id', u.id).maybeSingle(); return !!data?.is_admin; }
export function passwordProblem(p) {
  if (p.length < 8) return 'كلمة المرور ضعيفة: يجب ألا تقل عن ٨ أحرف.';
  if (!/[A-Za-z؀-ۿ]/.test(p) || !/\d/.test(p)) return 'كلمة المرور ضعيفة: اجمع بين الحروف والأرقام.';
  return '';
}
// رسائل الأخطاء بالعربية
export function arError(err) {
  const c = err?.code || '', m = (err?.message || '').toLowerCase();
  if (c === 'invalid_credentials' || m.includes('invalid login')) return 'البريد الإلكتروني أو كلمة المرور غير صحيحة.';
  if (c === 'user_already_exists' || m.includes('already registered')) return 'هذا البريد مسجّل من قبل. جرّب تسجيل الدخول أو استعادة كلمة السر.';
  if (c === 'weak_password' || m.includes('password should')) return 'كلمة المرور ضعيفة. استخدم ٨ أحرف على الأقل مع أرقام.';
  if (c === 'email_not_confirmed' || m.includes('not confirmed')) return 'لم يتم تأكيد البريد بعد. افتح رسالة التأكيد في بريدك.';
  if (c === 'same_password') return 'كلمة المرور الجديدة يجب أن تختلف عن القديمة.';
  if (c === 'email_address_invalid' || c === 'validation_failed' || m.includes('invalid email')) return 'صيغة البريد الإلكتروني غير صحيحة.';
  if (c.includes('rate_limit') || err?.status === 429) return 'محاولات كثيرة. انتظر دقيقة ثم حاول مرة أخرى.';
  if (m.includes('fetch') || m.includes('network')) return 'تعذّر الاتصال. تحقق من الإنترنت ثم حاول مرة أخرى.';
  return 'حدث خطأ غير متوقع. حاول مرة أخرى.';
}
