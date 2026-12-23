-- التصنيف: السماح بأي وظيفة (مهندس، مراقب، أو وظيفة يكتبها المستخدم) بدل عامل/مشغل فقط.
-- شغّل الملف ده مرة واحدة في Supabase: SQL Editor > New query > Paste > Run. لا يغيّر أي بيانات موجودة.
alter table public.workers drop constraint if exists workers_type_check;
alter table public.workers add constraint workers_type_check check (length(btrim(type)) between 1 and 60);
