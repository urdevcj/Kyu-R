-- Kyu-R corrective migration for an existing Supabase project.
-- Safe to run more than once. Review before execution; this file is not run automatically.
-- Corrects future timestamptz defaults and grants the backend service role access to the RPC.

begin;

create or replace function public.upsert_performance_record(
  p_user_id text,
  p_subject_id smallint,
  p_correct integer,
  p_incorrect integer
)
returns void
language plpgsql
security invoker
set search_path = public
as $$
begin
  if p_correct is null or p_incorrect is null or p_correct < 0 or p_incorrect < 0 then
    raise exception 'Correct and incorrect counts must be non-negative integers.';
  end if;

  insert into public.performance_records (
    user_id, subject_id, total_answered, total_correct, total_incorrect, last_played_at
  )
  values (
    p_user_id, p_subject_id, p_correct + p_incorrect, p_correct, p_incorrect, now()
  )
  on conflict (user_id, subject_id)
  do update set
    total_answered = public.performance_records.total_answered + excluded.total_answered,
    total_correct = public.performance_records.total_correct + excluded.total_correct,
    total_incorrect = public.performance_records.total_incorrect + excluded.total_incorrect,
    last_played_at = now();
end;
$$;

revoke all on function public.upsert_performance_record(text, smallint, integer, integer) from public;
grant usage on schema public to service_role;
grant execute on function public.upsert_performance_record(text, smallint, integer, integer) to service_role;

-- Store selected answers so the Smart Review feature can be reconstructed
-- after the Redis room state has been cleared.
create table if not exists public.game_answers (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.game_sessions(id) on delete cascade,
  user_id text not null references public.users(id) on delete cascade,
  question_id uuid not null references public.questions(id) on delete cascade,
  selected_choice_id uuid references public.answer_choices(id) on delete set null,
  is_correct boolean not null default false,
  answered_at timestamptz not null default now(),
  unique (session_id, user_id, question_id)
);
create index if not exists game_answers_user_session_idx on public.game_answers (user_id, session_id);
alter table public.game_answers enable row level security;

-- A timestamptz default must be an absolute instant. now() is correct;
-- now() AT TIME ZONE 'Asia/Manila' is a timezone-less timestamp and can shift data.
do $$
begin
  if to_regclass('public.users') is not null then
    alter table public.users alter column created_at set default now();
    alter table public.users alter column updated_at set default now();
  end if;
  if to_regclass('public.subjects') is not null then
    alter table public.subjects alter column created_at set default now();
  end if;
  if to_regclass('public.languages') is not null then
    alter table public.languages alter column created_at set default now();
  end if;
  if to_regclass('public.quizzes') is not null then
    alter table public.quizzes alter column created_at set default now();
    alter table public.quizzes alter column updated_at set default now();
  end if;
  if to_regclass('public.questions') is not null then
    alter table public.questions alter column created_at set default now();
    alter table public.questions alter column updated_at set default now();
  end if;
  if to_regclass('public.answer_choices') is not null then
    alter table public.answer_choices alter column created_at set default now();
    alter table public.answer_choices alter column updated_at set default now();
  end if;
  if to_regclass('public.game_sessions') is not null then
    alter table public.game_sessions alter column created_at set default now();
  end if;
  if to_regclass('public.game_results') is not null then
    alter table public.game_results alter column created_at set default now();
  end if;
  if to_regclass('public.performance_records') is not null then
    alter table public.performance_records alter column updated_at set default now();
  end if;
  if to_regclass('public.quiz_history') is not null then
    alter table public.quiz_history alter column played_at set default now();
  end if;
  if to_regclass('public.quiz_versions') is not null then
    alter table public.quiz_versions alter column saved_at set default now();
  end if;
  if to_regclass('public.saved_quizzes') is not null then
    alter table public.saved_quizzes alter column saved_at set default now();
  end if;
  if to_regclass('public.reports') is not null then
    alter table public.reports alter column created_at set default now();
  end if;
  if to_regclass('public.admin_settings') is not null then
    alter table public.admin_settings alter column updated_at set default now();
  end if;
end;
$$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

commit;
