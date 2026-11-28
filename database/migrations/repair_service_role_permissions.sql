-- Kyu-R: repair Supabase privileges and PostgREST relationships.
-- Run once in Supabase SQL Editor using the project owner/admin connection.
-- This does NOT grant access to anon/authenticated clients. The backend must
-- use SUPABASE_SERVICE_ROLE_KEY (the service_role secret), never the anon key.

begin;

-- The Express API uses the service_role key and performs authorization itself.
-- Explicit grants repair installations where table privileges were revoked.
grant usage on schema public to service_role;
grant all privileges on all tables in schema public to service_role;
grant all privileges on all sequences in schema public to service_role;

-- Keep privileges on future objects created by the current migration owner.
alter default privileges in schema public
  grant all privileges on tables to service_role;
alter default privileges in schema public
  grant all privileges on sequences to service_role;
alter default privileges in schema public
  grant execute on functions to service_role;

-- Restore the FK metadata PostgREST needs for quizzes -> quiz_languages and
-- quiz_languages -> languages embeds. NOT VALID avoids blocking the migration
-- on legacy orphan rows; new writes are still checked. Validate separately
-- after checking for orphaned records.
do $$
begin
  if to_regclass('public.quizzes') is null
     or to_regclass('public.quiz_languages') is null
     or to_regclass('public.languages') is null then
    raise notice 'Skipped quiz-language FK repair: one or more required tables are missing.';
    return;
  end if;

  if not exists (
    select 1
    from pg_constraint c
    join pg_attribute a
      on a.attrelid = c.conrelid
     and a.attnum = any(c.conkey)
    where c.contype = 'f'
      and c.conrelid = 'public.quiz_languages'::regclass
      and c.confrelid = 'public.quizzes'::regclass
      and a.attname = 'quiz_id'
  ) then
    alter table public.quiz_languages
      add constraint quiz_languages_quiz_id_fkey
      foreign key (quiz_id) references public.quizzes(id)
      on delete cascade not valid;
  end if;

  if not exists (
    select 1
    from pg_constraint c
    join pg_attribute a
      on a.attrelid = c.conrelid
     and a.attnum = any(c.conkey)
    where c.contype = 'f'
      and c.conrelid = 'public.quiz_languages'::regclass
      and c.confrelid = 'public.languages'::regclass
      and a.attname = 'language_id'
  ) then
    alter table public.quiz_languages
      add constraint quiz_languages_language_id_fkey
      foreign key (language_id) references public.languages(id)
      on delete restrict not valid;
  end if;
end
$$;

commit;

-- Ask PostgREST to refresh its schema cache so the new FK relationships are
-- immediately visible to Supabase REST queries.
notify pgrst, 'reload schema';

-- Optional verification:
-- 1) Confirm backend-role grants:
-- select table_name, privilege_type
-- from information_schema.role_table_grants
-- where grantee = 'service_role' and table_schema = 'public'
--   and table_name in ('user_roles', 'performance_records', 'quizzes', 'quiz_languages');
--
-- 2) Confirm FK relationships:
-- select conname, conrelid::regclass as source_table,
--        confrelid::regclass as target_table, convalidated
-- from pg_constraint
-- where contype = 'f'
--   and conrelid = 'public.quiz_languages'::regclass;
--
-- 3) If desired, validate the new constraints after checking for orphan rows:
-- alter table public.quiz_languages validate constraint quiz_languages_quiz_id_fkey;
-- alter table public.quiz_languages validate constraint quiz_languages_language_id_fkey;
