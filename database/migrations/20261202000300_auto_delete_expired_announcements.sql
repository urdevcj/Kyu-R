-- Permanently remove published announcements one hour after their expiry.
-- The announcement's dependent records are removed by their existing
-- ON DELETE CASCADE foreign keys (hearts, comments, comment hearts,
-- notifications, and announcement-targeted reports).

create or replace function public.delete_expired_announcements()
returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare
  v_deleted bigint;
begin
  delete from public.announcements
  where status = 'published'
    and published_at is not null
    and expires_at is not null
    and expires_at <= now() - interval '1 hour';

  get diagnostics v_deleted = row_count;
  return v_deleted;
end;
$$;

revoke all on function public.delete_expired_announcements() from public, anon, authenticated;
grant execute on function public.delete_expired_announcements() to service_role;

-- Supabase provides pg_cron for database-side scheduled jobs. Run every
-- minute so eligible announcements are removed shortly after the one-hour
-- grace period, without relying on an application server or active users.
create extension if not exists pg_cron;

do $$
declare
  v_job_id bigint;
begin
  for v_job_id in
    select jobid
    from cron.job
    where jobname = 'delete-expired-announcements'
  loop
    perform cron.unschedule(v_job_id);
  end loop;

  perform cron.schedule(
    'delete-expired-announcements',
    '* * * * *',
    'select public.delete_expired_announcements();'
  );
end;
$$;
