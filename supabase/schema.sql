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
