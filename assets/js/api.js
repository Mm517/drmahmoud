import { sb } from './supabase.js';
import { CURRICULUM } from './curriculum.js';
export const lessonUrl = (slug, id) => `/courses/${slug}/lessons/${id}/`;
export const safeLink = l => /^(\/(?!\/)|https:\/\/)/.test(l || '') ? l : '/courses/';
const ERR = {
  forbidden: 'مش مسموحلك بالعملية دي', insufficient_balance: 'رصيدك مش كفاية', already_enrolled: 'إنت مشترك في الكورس ده بالفعل',
  invalid_code: 'الكود غلط أو اتستخدم قبل كده', already_processed: 'الطلب ده اتراجع قبل كده', invalid_amount: 'المبلغ غير صحيح',
  free_course: 'الكورس ده مجاني', not_found: 'مش لاقيين الطلب ده', invalid_password: 'كلمة المرور لازم تكون 6 حروف على الأقل', not_logged_in: 'سجّل دخول الأول', not_authenticated: 'سجّل دخول الأول', not_pending: 'الطلب ده اتراجع قبل كده', course_not_found: 'الكورس مش موجود', course_is_free: 'الكورس ده مجاني', user_not_found: 'الطالب مش موجود', cannot_ban_self: 'متقدرش توقف حسابك', cannot_ban_admin: 'متقدرش توقف حساب أدمن',
};
export const say = (e, fb = 'حصلت مشكلة، جرّب تاني') => ERR[e?.message] || fb;
// الكورسات الأربعة (من المنهج) مدموجة مع بيانات Supabase وحالة اشتراك الطالب
export async function loadCourses(uid) {
  const [c, m, l] = await Promise.all([
    sb.from('courses').select('*').eq('published', true).order('id'),
    uid ? sb.from('enrollments').select('course_id').eq('user_id', uid) : { data: [] },
    sb.from('lessons').select('*').order('position'),
  ]);
  const mine = new Set((m.data || []).map(x => x.course_id));
  return CURRICULUM.map(cur => {
    const db = (c.data || []).find(x => x.slug === cur.slug);
    return { ...cur, db, id: db?.id, price: db?.price ?? 0, oldPrice: db?.old_price || 0, exclusive: !!db?.exclusive, owned: !!db && (!db.price || mine.has(db.id)), lessons: db ? (l.data || []).filter(x => x.course_id === db.id) : [] };
  });
}
