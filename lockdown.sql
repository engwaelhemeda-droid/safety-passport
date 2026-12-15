-- صلاحيات: المدير (Admin) يعدّل ويحذف ويغيّر الإعدادات، وباقي المستخدمين إضافة فقط.
-- شغّل الملف ده مرة واحدة في SQL Editor. لإضافة مدير تاني: insert into public.app_admins values ('email@example.com');

create table if not exists public.app_admins (email text primary key);
alter table public.app_admins enable row level security;
revoke all on public.app_admins from anon, authenticated;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.app_admins a where lower(a.email) = lower(coalesce(auth.jwt() ->> 'email', '')));
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

-- العمال: الكل يقرأ ويضيف، التعديل يمر على trigger "الإضافة فقط"، والحذف للمدير بس
drop policy if exists "staff all workers" on public.workers;
drop policy if exists "staff read workers" on public.workers;
drop policy if exists "staff add workers" on public.workers;
drop policy if exists "staff update workers" on public.workers;
drop policy if exists "admin delete workers" on public.workers;
create policy "staff read workers"   on public.workers for select to authenticated using (true);
create policy "staff add workers"    on public.workers for insert to authenticated with check (true);
create policy "staff update workers" on public.workers for update to authenticated using (true) with check (true);
create policy "admin delete workers" on public.workers for delete to authenticated using (public.is_admin());

-- عنصر قديم في القائمة: مسموح يتكمّل (خانة فاضية تتملي) لكن مش مسموح يتغيّر أو يتمسح
create or replace function public.sp_fill_only(o jsonb, n jsonb) returns boolean
language sql immutable as $$
  select coalesce(bool_and(coalesce(o ->> k, '') = '' or (n ->> k) is not distinct from (o ->> k)), true)
  from jsonb_object_keys(o) k;
$$;
create or replace function public.sp_list_add_only(o jsonb, n jsonb) returns boolean
language sql immutable as $$
  select jsonb_array_length(coalesce(n,'[]')) >= jsonb_array_length(coalesce(o,'[]'))
     and coalesce(bool_and(public.sp_fill_only(o -> i, n -> i)), true)
  from generate_series(0, jsonb_array_length(coalesce(o,'[]')) - 1) i;
$$;

create or replace function public.workers_add_only() returns trigger
language plpgsql security definer set search_path = public as $$
declare o jsonb := to_jsonb(old); n jsonb := to_jsonb(new); k text;
begin
  if public.is_admin() then return new; end if;
  foreach k in array array['code','employee_no','supervisor','sponsorship','type','name','name_ar','job','iqama','iqama_expiry',
                           'nationality','company','blood','emergency','notes','photo'] loop
    if coalesce(o ->> k, '') <> '' and (n ->> k) is distinct from (o ->> k) then
      raise exception 'add-only: لا يمكن تعديل % (مسموح بالإضافة فقط)', k;
    end if;
  end loop;
  if new.token is distinct from old.token or new.active is distinct from old.active or new.id is distinct from old.id then
    raise exception 'add-only: غير مسموح';
  end if;
  if not public.sp_list_add_only(old.courses, new.courses) then raise exception 'add-only: لا يمكن تعديل أو حذف دورة موجودة'; end if;
  if not public.sp_list_add_only(old.tov, new.tov) then raise exception 'add-only: لا يمكن تعديل أو حذف شهادة TUV موجودة'; end if;
  return new;
end $$;
drop trigger if exists workers_add_only on public.workers;
create trigger workers_add_only before update on public.workers for each row execute function public.workers_add_only();

-- الإعدادات: قراءة للكل، والتعديل للمدير بس
drop policy if exists "staff all settings" on public.settings;
drop policy if exists "staff read settings" on public.settings;
drop policy if exists "admin write settings" on public.settings;
create policy "staff read settings"  on public.settings for select to authenticated using (true);
create policy "admin write settings" on public.settings for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- الصور والشهادات: الكل يرفع، والاستبدال أو الحذف للمدير بس
drop policy if exists "staff update photos" on storage.objects;
drop policy if exists "staff delete photos" on storage.objects;
create policy "staff update photos" on storage.objects for update to authenticated using (bucket_id = 'photos' and public.is_admin());
create policy "staff delete photos" on storage.objects for delete to authenticated using (bucket_id = 'photos' and public.is_admin());
