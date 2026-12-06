create table profiles(id uuid primary key references auth.users on delete cascade, full_name text, grade text, is_admin boolean not null default false);
create table courses(id bigint generated always as identity primary key, slug text unique not null, title text not null, subject text default 'أحياء', grade text, description text, price int not null default 0, published boolean default true);
create table lessons(id bigint generated always as identity (start with 23323) primary key, course_id bigint not null references courses on delete cascade, title text not null, is_free boolean default false, position int default 0);
create table lesson_media(lesson_id bigint primary key references lessons on delete cascade, video_url text, notes_html text);
create table enrollments(user_id uuid references auth.users on delete cascade, course_id bigint references courses on delete cascade, created_at timestamptz default now(), primary key(user_id,course_id));
create table codes(code text primary key, course_id bigint not null references courses on delete cascade, used_by uuid, used_at timestamptz);
create table payment_requests(id bigint generated always as identity primary key, user_id uuid not null default auth.uid() references auth.users, course_id bigint not null references courses, receipt_path text not null, status text not null default 'pending', created_at timestamptz default now());

create function is_admin() returns boolean language sql security definer stable set search_path=public as $$ select coalesce((select is_admin from profiles where id=auth.uid()),false) $$;
create function has_access(l bigint) returns boolean language sql security definer stable set search_path=public as $$
 select auth.uid() is not null and exists(select 1 from lessons x join courses c on c.id=x.course_id where x.id=l and (x.is_free or c.price=0 or is_admin()
  or exists(select 1 from enrollments e where e.course_id=c.id and e.user_id=auth.uid()))) $$;
create function handle_new_user() returns trigger language plpgsql security definer set search_path=public as $$
 begin insert into profiles(id,full_name,grade) values(new.id,new.raw_user_meta_data->>'full_name',new.raw_user_meta_data->>'grade') on conflict do nothing; return new; end $$;
create trigger on_signup after insert on auth.users for each row execute function handle_new_user();
create function redeem_code(p_code text) returns bigint language plpgsql security definer set search_path=public as $$
 declare c codes; begin
  select * into c from codes where code=upper(trim(p_code)) and used_by is null for update;
  if not found then raise exception 'invalid_code'; end if;
  update codes set used_by=auth.uid(), used_at=now() where code=c.code;
  insert into enrollments(user_id,course_id) values(auth.uid(),c.course_id) on conflict do nothing;
  return c.course_id; end $$;
create function approve_request(p_id bigint) returns void language plpgsql security definer set search_path=public as $$
 declare r payment_requests; begin
  if not is_admin() then raise exception 'forbidden'; end if;
  update payment_requests set status='approved' where id=p_id returning * into r;
  insert into enrollments(user_id,course_id) values(r.user_id,r.course_id) on conflict do nothing; end $$;

alter table profiles enable row level security; alter table courses enable row level security; alter table lessons enable row level security;
alter table lesson_media enable row level security; alter table enrollments enable row level security; alter table codes enable row level security; alter table payment_requests enable row level security;
create policy "own profile" on profiles for select using (id=auth.uid() or is_admin());
create policy "read courses" on courses for select using (published or is_admin());
create policy "admin courses" on courses for all using (is_admin()) with check (is_admin());
create policy "read lessons" on lessons for select using (auth.uid() is not null);
create policy "admin lessons" on lessons for all using (is_admin()) with check (is_admin());
create policy "media by access" on lesson_media for select using (has_access(lesson_id));
create policy "admin media" on lesson_media for all using (is_admin()) with check (is_admin());
create policy "own enrollments" on enrollments for select using (user_id=auth.uid() or is_admin());
create policy "admin codes" on codes for all using (is_admin()) with check (is_admin());
create policy "own requests" on payment_requests for select using (user_id=auth.uid() or is_admin());
create policy "send request" on payment_requests for insert with check (user_id=auth.uid());
create policy "admin requests" on payment_requests for update using (is_admin());

insert into storage.buckets(id,name,public) values('receipts','receipts',false);
create policy "upload own receipt" on storage.objects for insert to authenticated with check (bucket_id='receipts' and (storage.foldername(name))[1]=auth.uid()::text);
create policy "admin reads receipts" on storage.objects for select using (bucket_id='receipts' and is_admin());

-- بعد ما تسجل دخول لأول مرة، خلّي نفسك أدمن:
-- update profiles set is_admin=true where id=(select id from auth.users where email='YOUR-EMAIL');
-- كورسات الصف الثالث الإعدادي الأربعة (الـ slug لازم يفضل زي ما هو عشان الصفحة الرئيسية تربط الصور):
insert into courses(slug,title,subject,grade,description,price) values
('electricity-prep3','الكهربية','علوم','تالتة إعدادي','الكهربية في الفيزياء',200),
('chemistry-prep3','الكيمياء','علوم','تالتة إعدادي','الوحدة الأولى',200),
('reproduction-prep3','التكاثر','أحياء','تالتة إعدادي','الوحدة الثالثة',200),
('geology-prep3','الجيولوجيا','علوم','تالتة إعدادي','الوحدة الرابعة',200);

-- تسجيل طالب بدون إيميل (بيتفعّل فورًا)
create or replace function public.register_student(p_username text, p_name text, p_password text)
returns void language plpgsql security definer set search_path = public, extensions as $$
declare u text := lower(trim(p_username)); em text; uid uuid := gen_random_uuid();
begin
  if u !~ '^[a-z0-9_]{3,20}$' then raise exception 'invalid_username'; end if;
  if length(coalesce(p_password,'')) < 6 or length(p_password) > 72 then raise exception 'invalid_password'; end if;
  if length(trim(coalesce(p_name,''))) < 2 or length(p_name) > 80 then raise exception 'invalid_name'; end if;
  em := u || '@students.example.com';
  if exists (select 1 from auth.users where email = em) then raise exception 'username_taken'; end if;
  insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change, email_change_token_current)
  values ('00000000-0000-0000-0000-000000000000', uid, 'authenticated', 'authenticated', em, crypt(p_password, gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}'::jsonb, jsonb_build_object('full_name', trim(p_name), 'grade', 'prep3', 'username', u), now(), now(), '', '', '', '', '');
  insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
  values (gen_random_uuid(), uid, uid::text, jsonb_build_object('sub', uid::text, 'email', em, 'email_verified', true, 'phone_verified', false), 'email', now(), now(), now());
end $$;
revoke all on function public.register_student(text,text,text) from public;
grant execute on function public.register_student(text,text,text) to anon, authenticated;
-- =====================================================================
-- Migration v2 (متطابقة مع قاعدة البيانات الحية): المحفظة + الامتحانات + البانرات + دوال الأدمن
-- آمنة للتشغيل أكتر من مرة، ومبتلمسش أي جدول kt_*.
-- الجزء الوحيد اللي اتطبّق فعلًا على المشروع الحالي: exam_results (الباقي كان موجود).
-- =====================================================================
create table if not exists public.wallets(user_id uuid primary key references auth.users on delete cascade, balance int not null default 0 check (balance>=0));
create table if not exists public.wallet_transactions(id bigint generated always as identity primary key, user_id uuid not null references auth.users on delete cascade, amount int not null, type text not null, note text, created_at timestamptz not null default now());
create table if not exists public.exams(id bigint generated always as identity primary key, course_id bigint references public.courses on delete cascade, title text not null, description text, duration_min int, total_marks int, published boolean not null default true, created_at timestamptz not null default now());
create table if not exists public.exam_links(exam_id bigint primary key references public.exams on delete cascade, url text not null);   -- رابط الامتحان بيتقري بس لو الطالب مشترك
create table if not exists public.exam_results(user_id uuid not null references auth.users on delete cascade, exam_id bigint not null references public.exams on delete cascade, score int not null, created_at timestamptz not null default now(), primary key(user_id,exam_id,created_at));
create table if not exists public.banners(id bigint generated always as identity primary key, title text not null, subtitle text, image_url text not null, link text, position int not null default 0, active boolean not null default true);
alter table public.courses add column if not exists exclusive boolean not null default false;
alter table public.courses add column if not exists old_price int;
alter table public.payment_requests add column if not exists kind text not null default 'course';   -- course | topup
alter table public.payment_requests add column if not exists amount int;
alter table public.payment_requests add column if not exists method text;
alter table public.payment_requests add column if not exists note text;
alter table public.payment_requests alter column course_id drop not null;

alter table public.wallets enable row level security; alter table public.wallet_transactions enable row level security;
alter table public.exams enable row level security; alter table public.exam_links enable row level security;
alter table public.exam_results enable row level security; alter table public.banners enable row level security;
drop policy if exists "own wallet" on public.wallets; create policy "own wallet" on public.wallets for select using (user_id=auth.uid() or is_admin());
drop policy if exists "own wallet tx" on public.wallet_transactions; create policy "own wallet tx" on public.wallet_transactions for select using (user_id=auth.uid() or is_admin());
-- مفيش insert/update على المحفظة من العميل: الرصيد بيتعدّل بس من دوال security definer تحت
drop policy if exists "read exams" on public.exams; create policy "read exams" on public.exams for select using (is_admin() or (published and auth.uid() is not null));
drop policy if exists "admin exams" on public.exams; create policy "admin exams" on public.exams for all using (is_admin()) with check (is_admin());
drop policy if exists "exam link by access" on public.exam_links; create policy "exam link by access" on public.exam_links for select using (is_admin() or exists(select 1 from exams x where x.id=exam_links.exam_id and x.published and ((x.course_id is null and auth.uid() is not null) or has_course_access(x.course_id))));
drop policy if exists "admin exam links" on public.exam_links; create policy "admin exam links" on public.exam_links for all using (is_admin()) with check (is_admin());
drop policy if exists "own exam results" on public.exam_results; create policy "own exam results" on public.exam_results for select using (user_id=auth.uid() or is_admin());
drop policy if exists "admin exam results" on public.exam_results; create policy "admin exam results" on public.exam_results for all using (is_admin()) with check (is_admin());
drop policy if exists "read banners" on public.banners; create policy "read banners" on public.banners for select using (active or is_admin());
drop policy if exists "admin banners" on public.banners; create policy "admin banners" on public.banners for all using (is_admin()) with check (is_admin());
drop policy if exists "send request" on public.payment_requests; create policy "send request" on public.payment_requests for insert with check (user_id=auth.uid() and status='pending' and (amount is null or amount>0));

create or replace function public.has_course_access(p_course bigint) returns boolean language sql stable security definer set search_path=public as $$
  select auth.uid() is not null and exists(select 1 from courses c where c.id=p_course and (c.price=0 or public.is_admin() or exists(select 1 from enrollments e where e.course_id=c.id and e.user_id=auth.uid()))) $$;
create or replace function public._credit(p_user uuid, p_amount int, p_type text, p_note text) returns void language plpgsql security definer set search_path=public as $$
begin
  update wallets set balance=balance+p_amount where user_id=p_user;
  if not found then if p_amount<0 then raise exception 'insufficient_balance'; end if; insert into wallets(user_id,balance) values(p_user,p_amount); end if;
  insert into wallet_transactions(user_id,amount,type,note) values(p_user,p_amount,p_type,p_note);
end $$;
revoke all on function public._credit(uuid,int,text,text) from public, anon, authenticated;
create or replace function public.approve_request(p_id bigint) returns void language plpgsql security definer set search_path=public as $$
declare r payment_requests; pr int; begin
  if not is_admin() then raise exception 'forbidden'; end if;
  select * into r from payment_requests where id=p_id and status='pending' for update;
  if not found then raise exception 'not_pending'; end if;
  if r.kind='topup' then
    if coalesce(r.amount,0)<=0 then raise exception 'invalid_amount'; end if;
    perform _credit(r.user_id, r.amount, 'topup', 'شحن رصيد (تحويل)');
  else
    select price into pr from courses where id=r.course_id;
    insert into enrollments(user_id,course_id) values(r.user_id,r.course_id) on conflict do nothing;
    update payment_requests set amount=coalesce(amount,pr) where id=p_id;
  end if;
  update payment_requests set status='approved' where id=p_id;
end $$;
create or replace function public.reject_request(p_id bigint, p_note text default null) returns void language plpgsql security definer set search_path=public as $$
begin
  if not is_admin() then raise exception 'forbidden'; end if;
  update payment_requests set status='rejected', note=p_note where id=p_id and status='pending';
  if not found then raise exception 'not_pending'; end if;
end $$;
create or replace function public.buy_course_with_wallet(p_course bigint) returns void language plpgsql security definer set search_path=public as $$
declare c courses; begin
  if auth.uid() is null then raise exception 'not_authenticated'; end if;
  select * into c from courses where id=p_course and published;
  if not found then raise exception 'course_not_found'; end if;
  if c.price<=0 then raise exception 'course_is_free'; end if;
  if exists(select 1 from enrollments where user_id=auth.uid() and course_id=p_course) then raise exception 'already_enrolled'; end if;
  update wallets set balance=balance-c.price where user_id=auth.uid() and balance>=c.price;
  if not found then raise exception 'insufficient_balance'; end if;
  insert into wallet_transactions(user_id,amount,type,note) values(auth.uid(),-c.price,'purchase','شراء كورس: '||c.title);
  insert into enrollments(user_id,course_id) values(auth.uid(),p_course);
end $$;
create or replace function public.admin_stats() returns json language plpgsql stable security definer set search_path=public as $$
begin
  if not is_admin() then raise exception 'forbidden'; end if;
  return json_build_object('students',(select count(*) from profiles where not is_admin),'enrollments',(select count(*) from enrollments),
    'pending',(select count(*) from payment_requests where status='pending'),'revenue',(select coalesce(sum(amount),0) from payment_requests where status='approved'),
    'lessons',(select count(*) from lessons),'exams',(select count(*) from exams));
end $$;
create or replace function public.admin_list_students() returns table(id uuid, full_name text, username text, grade text, created_at timestamptz, balance int, courses_count bigint, banned boolean, is_admin boolean)
language plpgsql stable security definer set search_path=public as $$
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  return query select p.id, p.full_name, coalesce(u.raw_user_meta_data->>'username', split_part(u.email,'@',1)), p.grade, u.created_at, coalesce(w.balance,0),
    (select count(*) from enrollments e where e.user_id=p.id), (u.banned_until is not null and u.banned_until>now()), p.is_admin
  from profiles p join auth.users u on u.id=p.id left join wallets w on w.user_id=p.id order by u.created_at desc;
end $$;
create or replace function public.admin_user_courses(p_user uuid) returns setof bigint language plpgsql stable security definer set search_path=public as $$
begin if not is_admin() then raise exception 'forbidden'; end if; return query select course_id from enrollments where user_id=p_user; end $$;
create or replace function public.admin_set_enrollment(p_user uuid, p_course bigint, p_on boolean) returns void language plpgsql security definer set search_path=public as $$
begin
  if not is_admin() then raise exception 'forbidden'; end if;
  if not exists(select 1 from profiles where id=p_user) then raise exception 'user_not_found'; end if;
  if p_on then insert into enrollments(user_id,course_id) values(p_user,p_course) on conflict do nothing; else delete from enrollments where user_id=p_user and course_id=p_course; end if;
end $$;
create or replace function public.admin_adjust_wallet(p_user uuid, p_amount int, p_note text default null) returns void language plpgsql security definer set search_path=public as $$
begin
  if not is_admin() then raise exception 'forbidden'; end if;
  if p_amount is null or p_amount=0 then raise exception 'invalid_amount'; end if;
  if not exists(select 1 from profiles where id=p_user) then raise exception 'user_not_found'; end if;
  perform _credit(p_user, p_amount, case when p_amount>0 then 'admin_credit' else 'admin_debit' end, coalesce(nullif(trim(p_note),''),'تعديل من الإدارة'));
end $$;
create or replace function public.admin_set_password(p_user uuid, p_password text) returns void language plpgsql security definer set search_path=public, extensions as $$
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  if length(coalesce(p_password,''))<6 or length(p_password)>72 then raise exception 'invalid_password'; end if;
  if not exists(select 1 from profiles where id=p_user) then raise exception 'user_not_found'; end if;
  update auth.users set encrypted_password=crypt(p_password, gen_salt('bf')), updated_at=now() where id=p_user;
end $$;
create or replace function public.admin_set_ban(p_user uuid, p_ban boolean) returns void language plpgsql security definer set search_path=public as $$
begin
  if not is_admin() then raise exception 'forbidden'; end if;
  if p_user=auth.uid() then raise exception 'cannot_ban_self'; end if;
  if exists(select 1 from profiles where id=p_user and is_admin) then raise exception 'cannot_ban_admin'; end if;
  if not exists(select 1 from profiles where id=p_user) then raise exception 'user_not_found'; end if;
  update auth.users set banned_until = case when p_ban then now() + interval '100 years' else null end where id=p_user;
end $$;
-- Migration v3: أسئلة الطلاب للأدمن
create table if not exists public.questions(
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users on delete cascade,
  course_id bigint references public.courses on delete set null,
  body text not null check (length(trim(body)) between 3 and 1500),
  answer text check (answer is null or length(answer) <= 3000),
  answered_at timestamptz,
  created_at timestamptz not null default now());
alter table public.questions enable row level security;
drop policy if exists "own questions read" on public.questions; create policy "own questions read" on public.questions for select using (user_id=auth.uid() or is_admin());
drop policy if exists "ask question" on public.questions; create policy "ask question" on public.questions for insert with check (user_id=auth.uid() and answer is null);
drop policy if exists "admin answer" on public.questions; create policy "admin answer" on public.questions for update using (is_admin()) with check (is_admin());
drop policy if exists "admin delete question" on public.questions; create policy "admin delete question" on public.questions for delete using (is_admin());
-- Migration v4: صورة البروفايل
alter table public.profiles add column if not exists avatar_url text;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('avatars','avatars',true,2097152,array['image/jpeg','image/png','image/webp']) on conflict (id) do nothing;
drop policy if exists "upload own avatar" on storage.objects; create policy "upload own avatar" on storage.objects for insert to authenticated with check (bucket_id='avatars' and (storage.foldername(name))[1]=auth.uid()::text);
drop policy if exists "update own avatar" on storage.objects; create policy "update own avatar" on storage.objects for update to authenticated using (bucket_id='avatars' and (storage.foldername(name))[1]=auth.uid()::text);
drop policy if exists "delete own avatar" on storage.objects; create policy "delete own avatar" on storage.objects for delete to authenticated using (bucket_id='avatars' and (storage.foldername(name))[1]=auth.uid()::text);
create or replace function public.set_avatar(p_path text) returns void language plpgsql security definer set search_path=public as $$
begin
  if auth.uid() is null then raise exception 'not_authenticated'; end if;
  if p_path is not null and p_path !~ ('^' || auth.uid()::text || '/[A-Za-z0-9_.-]+$') then raise exception 'forbidden'; end if;
  update profiles set avatar_url = p_path where id = auth.uid();
end $$;
revoke all on function public.set_avatar(text) from public; grant execute on function public.set_avatar(text) to authenticated;

-- ===== Migration v3: صورة اختيارية للدرس (لو فاضية بتظهر أيقونة) =====
alter table public.lessons add column if not exists image_url text;
insert into storage.buckets (id, name, public) values ('lesson-images', 'lesson-images', true) on conflict (id) do nothing;
drop policy if exists "lesson images public read" on storage.objects;
drop policy if exists "lesson images admin insert" on storage.objects;
drop policy if exists "lesson images admin delete" on storage.objects;
create policy "lesson images public read" on storage.objects for select using (bucket_id = 'lesson-images');
create policy "lesson images admin insert" on storage.objects for insert to authenticated with check (bucket_id = 'lesson-images' and public.is_admin());
create policy "lesson images admin delete" on storage.objects for delete to authenticated using (bucket_id = 'lesson-images' and public.is_admin());
