-- محرر البيانات (Editor): يعدّل بيانات العمال والدورات وشهادات TUV الموجودة، بدون حذف وبدون تغيير الإعدادات.
-- لإضافة محرر: insert into public.app_editors values ('email@example.com');
-- لإلغاء محرر: delete from public.app_editors where email = 'email@example.com';
create table if not exists public.app_editors (email text primary key);
alter table public.app_editors enable row level security;
revoke all on public.app_editors from anon, authenticated;

create or replace function public.is_editor() returns boolean
language sql stable security definer set search_path = public as $$
  select public.is_admin() or exists (select 1 from public.app_editors e where lower(e.email) = lower(coalesce(auth.jwt() ->> 'email', '')));
$$;
revoke all on function public.is_editor() from public;
grant execute on function public.is_editor() to authenticated;

create or replace function public.workers_add_only() returns trigger
language plpgsql security definer set search_path = public as $$
declare o jsonb := to_jsonb(old); n jsonb := to_jsonb(new); k text;
begin
  if public.is_editor() then return new; end if;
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
