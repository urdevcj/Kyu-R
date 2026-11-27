create table if not exists performance_records (
  id              uuid        primary key default gen_random_uuid(),
  user_id         text        not null references users(id) on delete cascade,
  subject_id      smallint    not null references subjects(id) on delete restrict,
  total_answered  integer     not null default 0,
  total_correct   integer     not null default 0,
  total_incorrect integer     not null default 0,
  last_played_at  timestamptz not null default (now() at time zone 'Asia/Manila'),
  updated_at      timestamptz not null default (now() at time zone 'Asia/Manila'),
  unique (user_id, subject_id)
);

alter table performance_records
  add constraint total_answered_non_negative  check (total_answered  >= 0),
  add constraint total_correct_non_negative   check (total_correct   >= 0),
  add constraint total_incorrect_non_negative check (total_incorrect >= 0),
  add constraint totals_consistent check (
    total_answered = total_correct + total_incorrect
  );

create index performance_records_user_id_idx on performance_records (user_id);

create trigger performance_records_set_updated_at
  before update on performance_records
  for each row
  execute function set_updated_at();

alter table performance_records enable row level security;

create policy "performance_records_select_own"
  on performance_records
  for select
  to authenticated
  using (auth.uid()::text = user_id);

-- Researcher and Developer can read all records for the research dashboard.
create policy "performance_records_select_admin"
  on performance_records
  for select
  to authenticated
  using (
    exists (
      select 1 from user_roles
      where user_id = auth.uid()::text
        and role in ('Developer', 'Researcher')
    )
  );

-- Written by the server at game end. No client insert or update policy.