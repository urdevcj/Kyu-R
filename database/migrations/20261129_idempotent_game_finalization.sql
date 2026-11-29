begin;

create table if not exists public.performance_record_events (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.game_sessions(id) on delete cascade,
  user_id text not null references public.users(id) on delete cascade,
  subject_id smallint not null references public.subjects(id) on delete restrict,
  correct_count integer not null default 0 check (correct_count >= 0),
  incorrect_count integer not null default 0 check (incorrect_count >= 0),
  created_at timestamptz not null default now(),
  constraint performance_record_events_session_user_subject_key
    unique (session_id, user_id, subject_id),
  constraint performance_record_events_non_empty
    check (correct_count + incorrect_count > 0)
);

create index if not exists performance_record_events_session_idx
  on public.performance_record_events(session_id);

alter table public.performance_record_events enable row level security;

create or replace function public.apply_session_performance_record(
  p_session_id uuid,
  p_user_id text,
  p_subject_id smallint,
  p_correct integer,
  p_incorrect integer
)
returns boolean
language plpgsql
security invoker
set search_path = public
as $$
declare
  inserted_count integer;
begin
  if p_session_id is null or p_user_id is null or p_subject_id is null
    or p_correct is null or p_incorrect is null
    or p_correct < 0 or p_incorrect < 0
    or p_correct + p_incorrect <= 0 then
    raise exception 'Invalid session performance payload.';
  end if;

  -- Historical results remain, but deleted accounts no longer accumulate
  -- profile performance records when a delayed game finalization retries.
  if exists (
    select 1 from public.users
    where id = p_user_id
      and split_part(email, '@', 2) = 'deleted.invalid'
  ) then
    return false;
  end if;

  insert into public.performance_record_events (
    session_id, user_id, subject_id, correct_count, incorrect_count
  )
  values (
    p_session_id, p_user_id, p_subject_id, p_correct, p_incorrect
  )
  on conflict (session_id, user_id, subject_id) do nothing;

  get diagnostics inserted_count = row_count;

  if inserted_count = 0 then
    return false;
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

  return true;
end;
$$;

revoke all on function public.apply_session_performance_record(uuid, text, smallint, integer, integer) from public;
grant usage on schema public to service_role;
grant select, insert on public.performance_record_events to service_role;
grant execute on function public.apply_session_performance_record(uuid, text, smallint, integer, integer) to service_role;

commit;
