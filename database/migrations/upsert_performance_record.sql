create or replace function upsert_performance_record(
  p_user_id    text,
  p_subject_id smallint,
  p_correct    integer,
  p_incorrect  integer
)
returns void
language plpgsql
as $$
begin
  insert into performance_records (
    user_id,
    subject_id,
    total_answered,
    total_correct,
    total_incorrect,
    last_played_at
  )
  values (
    p_user_id,
    p_subject_id,
    p_correct + p_incorrect,
    p_correct,
    p_incorrect,
    now()
  )
  on conflict (user_id, subject_id)
  do update set
    total_answered  = performance_records.total_answered  + excluded.total_answered,
    total_correct   = performance_records.total_correct   + excluded.total_correct,
    total_incorrect = performance_records.total_incorrect + excluded.total_incorrect,
    last_played_at  = now();
end;
$$;

-- Only the service role can execute this function.
revoke execute on function upsert_performance_record(text, smallint, integer, integer) from public;
GRANT USAGE ON SCHEMA public TO service_role;
GRANT EXECUTE ON FUNCTION upsert_performance_record(text, smallint, integer, integer) TO service_role;
