# منصة د. محمود فتحي
HTML + CSS + JS + Supabase (من غير أي build).
1. في Supabase: SQL Editor > شغّل `supabase/schema.sql`.
2. Authentication > URL Configuration: حط رابط موقعك في Site URL وأضف `https://موقعك/**` في Redirect URLs.
3. حط URL و anon key في `assets/js/config.js` ورابط قناة اليوتيوب.
4. ادخل بإيميلك مرة من /login/ وبعدين شغّل سطر `is_admin` اللي في آخر الـ SQL.
5. ارفع المجلد كله على Vercel/Netlify/GitHub Pages (الرابط لازم يكون على الجذر `/`).

## تحديثات الصف الثالث الإعدادي
- التسجيل لطلاب الصف الثالث الإعدادي فقط (خانة تأكيد + `grade: prep3` في بيانات المستخدم). صفحة الدخول مبتعملش حسابات جديدة.
- الصفحة الرئيسية بقت عامة (من غير تسجيل دخول)، والكورسات الأربعة معرّفة في `assets/js/curriculum.js` وبتتربط بكورسات Supabase عن طريق الـ slug:
  `electricity-prep3` / `chemistry-prep3` / `reproduction-prep3` / `geology-prep3`.
- لو قاعدتك شغالة بالفعل: شغّل `alter table profiles add column grade text;` ثم أعد إنشاء دالة `handle_new_user` من `schema.sql`، وأضف الكورسات الأربعة (آخر الملف) واحذف كورس "تانية إعدادي" من صفحة الإدارة.
- الخط: Readex Pro (مستضاف في `assets/fonts`).
