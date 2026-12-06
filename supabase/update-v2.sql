-- التحديث الثاني: وضع الضيف + التقييمات + أرقام الصفحة الخارجية
-- شغّله في SQL Editor بعد schema.sql (آمن لو اتشغّل أكتر من مرة).

-- 1) الضيف (بدون تسجيل) يقدر يشوف قائمة الدروس والدروس المجانية بس
create or replace function has_access(l bigint) returns boolean language sql security definer stable set search_path=public as $$
 select exists(select 1 from lessons x join courses c on c.id=x.course_id
  where x.id=l and (c.published or is_admin())
   and (x.is_free or c.price=0 or (auth.uid() is not null and (is_admin()
        or exists(select 1 from enrollments e where e.course_id=c.id and e.user_id=auth.uid()))))) $$;
drop policy if exists "read lessons" on lessons;
create policy "read lessons" on lessons for select using (exists(select 1 from courses c where c.id=course_id));

-- 2) التقييمات: الطالب المسجّل يضيف، وتظهر بعد موافقة المدرس
create table if not exists reviews(
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  rating int not null check (rating between 1 and 5),
  comment text not null check (char_length(comment) between 5 and 500),
  approved boolean not null default false,
  created_at timestamptz not null default now(),
  unique(user_id));
alter table reviews enable row level security;
drop policy if exists "read reviews" on reviews;
drop policy if exists "add own review" on reviews;
drop policy if exists "admin update reviews" on reviews;
drop policy if exists "admin delete reviews" on reviews;
create policy "read reviews" on reviews for select using (approved or user_id=auth.uid() or is_admin());
create policy "add own review" on reviews for insert to authenticated
  with check (user_id=auth.uid() and approved=false and coalesce((auth.jwt()->>'is_anonymous')::boolean,false)=false);
create policy "admin update reviews" on reviews for update using (is_admin()) with check (is_admin());
create policy "admin delete reviews" on reviews for delete using (is_admin());

-- 3) أرقام شريط الإحصاء (عدد الطلاب والدروس المنشورة)
create or replace function public_stats() returns json language sql security definer stable set search_path=public as $$
 select json_build_object(
  'students',(select count(*) from profiles where not is_admin),
  'lessons',(select count(*) from lessons l join courses c on c.id=l.course_id where c.published)) $$;
grant execute on function public_stats() to anon, authenticated;
