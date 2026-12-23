-- Safety Passport · جواز السلامة
-- شغّل الملف ده مرة واحدة في Supabase: SQL Editor > New query > Paste > Run



create table if not exists public.workers (
  id uuid primary key default gen_random_uuid(),
  token text unique not null default replace(gen_random_uuid()::text, '-', ''), -- رابط الـQR العام (لا يمكن تخمينه)
  code text unique,
  employee_no text,
  supervisor text,
  sponsorship text,
  type text not null default 'worker' constraint workers_type_check check (length(btrim(type)) between 1 and 60),
  name text not null,
  name_ar text,
  job text,
  iqama text unique,
  iqama_expiry date,
  nationality text,
  company text,
  blood text,
  emergency text,
  notes text,
  photo text,
  courses jsonb not null default '[]'::jsonb,
  tov jsonb not null default '[]'::jsonb,
  active boolean not null default true,
  updated_at timestamptz not null default now()
);

create table if not exists public.settings (
  id int primary key default 1 check (id = 1),
  data jsonb not null default '{}'::jsonb
);
insert into public.settings (id, data) values (1, '{"project":"المناخ","owner":"شركة المياه الوطنية","warnDays":30}') on conflict do nothing;

-- الحماية: الجداول مقفولة تماماً على الزوار، والمهندسون المسجّلون فقط يقرؤون ويعدّلون
alter table public.workers enable row level security;
alter table public.settings enable row level security;

drop policy if exists "staff all workers" on public.workers;
create policy "staff all workers" on public.workers for all to authenticated using (true) with check (true);
drop policy if exists "staff all settings" on public.settings;
create policy "staff all settings" on public.settings for all to authenticated using (true) with check (true);

-- الصفحة العامة: الزائر يقرأ عاملاً واحداً فقط بالرمز الموجود في الـQR، ولا يقدر يشوف قائمة العمال
create or replace function public.get_passport(t text)
returns json
language sql
security definer
set search_path = public
stable
as $$
  select json_build_object(
    'worker', (select to_jsonb(w) - 'id' - 'emergency' - 'notes' - 'sponsorship' from public.workers w where w.token = t and w.active limit 1),
    'settings', (select data from public.settings where id = 1)
  );
$$;
revoke all on function public.get_passport(text) from public;
grant execute on function public.get_passport(text) to anon, authenticated;

-- الصور: مخزن عام للقراءة (أسماء الملفات عشوائية)، والرفع للمهندسين فقط
insert into storage.buckets (id, name, public) values ('photos', 'photos', true) on conflict (id) do nothing;
drop policy if exists "staff upload photos" on storage.objects;
create policy "staff upload photos" on storage.objects for insert to authenticated with check (bucket_id = 'photos');
drop policy if exists "staff update photos" on storage.objects;
create policy "staff update photos" on storage.objects for update to authenticated using (bucket_id = 'photos');
drop policy if exists "staff delete photos" on storage.objects;
create policy "staff delete photos" on storage.objects for delete to authenticated using (bucket_id = 'photos');

-- ترقية لقاعدة موجودة
alter table public.workers add column if not exists employee_no text;
alter table public.workers add column if not exists supervisor text;
alter table public.workers add column if not exists sponsorship text;
