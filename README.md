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

## الدخول بدون إيميل
- التسجيل: اسم + اسم مستخدم (إنجليزي) + كلمة مرور، والحساب بيتفعّل فورًا عن طريق الدالة `register_student` في `supabase/schema.sql` (من غير أي رسالة).
- الحساب بيتخزّن بإيميل داخلي `username@students.example.com` (مش بيتبعتله حاجة).
- الأدمن: سجّل كطالب عادي ثم شغّل `update profiles set is_admin=true where id=(select id from auth.users where email='USERNAME@students.example.com');`
- مفيش استرجاع لكلمة المرور بالإيميل. لو طالب نسيها: من Supabase > Authentication > Users > Reset password.

## صفحات الطالب والإدارة (v2)
- الصفحات: `/courses/` (بانر + تابات: الحصريات/الكورسات/الدروس/الامتحانات) · `/courses/<slug>/` صفحة كل كورس · `/exams/` · `/account/` · `/wallet/` · `/pay/` · `404.html`.
- الإدارة (للأدمن فقط، غيره بيتحول لـ `/home/`): `/stuff/admin/` · `/stuff/admin/paing-request/` · `/stuff/admin/student-managment/` · والصفحة القديمة `/stuff/coursesandlessons-managment/` زي ما هي.
- الدروس: كل كورس ليه فولدر `courses/<slug>/lessons/`. أي درس بتضيفه من صفحة الإدارة بيشتغل **فورًا** من غير ملف (الـ rewrite في `vercel.json` بيفتح `/lesson/`). ولو نزّلت ملف الدرس وحطيته في الفولدر هيشتغل برضه.
- طرق الدفع وأرقامها: `PAYMENT_METHODS` في `assets/js/config.js` (الأرقام الحالية placeholder، غيّرها).
- الامتحانات: الرابط بيتخزّن في `exam_links` (بيتقري بس للمشترك). نتائج الطلاب في `exam_results` (الأدمن بس هو اللي يكتب).
- الأيقونات: `assets/img/icons/*.webp` (مقصوصة من مكتبتي الأيقونات ثلاثية الأبعاد).
- قاعدة البيانات: `supabase/schema.sql` آخره Migration v2 متطابقة مع قاعدة البيانات الحية، ومبتلمسش أي جدول `kt_*`.
- Vercel: `vercel.json` فيه `trailingSlash` و rewrite الدروس وهيدرز، وملف `404.html` بيتخدم تلقائيًا بكود 404.

## تحديثات v9
- الرئيسية: اتشال شريط "التسجيل مفتوح" ومعلومات الهيرو، وعنوان الهيرو بيتكتب بأنيميشن (`assets/js/typewriter.js`). الكورسات بقت كاروسيل بأسهم (`assets/js/carousel.js`)، وآراء الطلاب كروت بتتقلب (`assets/js/reviews.js`)، وقسم "جاهز تبدأ؟" بأيقونات مذاكرة.
- ساحة الطالب `/courses/`: اتشال بانر الحصريات وسكلتونه، وتابات الحصريات/الدروس. الدروس بقت جوا صفحة كل كورس بس، في كروت كبيرة بصورة (`lessons.image_url`) أو أيقونة، والامتحانات بأيقونة.
- شغّل **Migration v3** (آخر `supabase/schema.sql`) علشان عمود `image_url` وبكت `lesson-images`. صورة الدرس بتترفع من صفحة إدارة الكورسات والدروس.
- الدارك/لايت: سويتش شمس/قمر، و`data-theme` بتتحط دايمًا من أول تحميل.
- خط العناوين: غيّر `--font-display` في `assets/css/base.css` (شوف تعليق الخط هناك).
