# منصة د. محمود فتحي
HTML + CSS + JS + Supabase (من غير أي build ولا frameworks).

## التشغيل
1. Supabase > SQL Editor: شغّل `supabase/schema.sql` ثم `supabase/update-v2.sql` (الوضع الضيف + التقييمات + الأرقام).
2. Authentication > URL Configuration: حط رابط موقعك في Site URL وأضف `https://موقعك/**` في Redirect URLs (لازم يشمل `/reset/` و`/login/`).
3. Authentication > Providers > Email: الباسورد مفعّل. لو عايز الطالب يدخل فورًا بعد التسجيل، قفّل "Confirm email".
4. حط URL و anon key في `assets/js/config.js`، وعدّل `TEACHER.years` لسنوات خبرتك.
5. سجّل حساب من `/register/` ثم شغّل سطر `is_admin` اللي في آخر `schema.sql`.
6. ارفع المجلد كله على Vercel/Netlify/GitHub Pages (الرابط لازم يكون على الجذر `/`).

## الهيكل
- `/` الصفحة الخارجية، `/teacher/` عن المدرس، `/home/` الكورسات والدروس، `/login/` `/register/` `/forgot/` `/reset/`.
- `assets/css`: `base` `theme` (كل الألوان) `sections` `hero` `courses` `reviews` `auth` `teacher`.
- `assets/js`: `theme` `nav` `typewriter` `reveal` `counters` `faq` `landing` `reviews`.
- موافقة التقييمات من لوحة الإدارة > تبويب "التقييمات".
- صورة المدرس في الهيرو: `assets/img/teacher-hero.jpg` (مقصوصة من البانر). استبدلها بصورة أوضح بنفس الاسم.
