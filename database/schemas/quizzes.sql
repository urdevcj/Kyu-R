create type quiz_status as enum ('draft', 'published', 'unpublished');

create table if not exists quizzes (
  id          uuid        primary key default gen_random_uuid(),
  owner_id    text        not null references users(id) on delete cascade,
  subject_id  smallint    not null references subjects(id) on delete restrict,
  title       text        not null,
  description text,
  difficulty  text        not null,
  status      quiz_status not null default 'draft',
  created_at  timestamptz not null default (now() at time zone 'Asia/Manila'),
  updated_at  timestamptz not null default (now() at time zone 'Asia/Manila')
);

alter table quizzes
  add constraint quiz_title_length       check (char_length(title)       between 3 and 100),
  add constraint quiz_description_length check (char_length(description) <= 500),
  add constraint quiz_difficulty_known   check (difficulty in ('Easy', 'Medium', 'Hard', 'Expert'));

create trigger quizzes_set_updated_at
  before update on quizzes
  for each row
  execute function set_updated_at();

create index quizzes_owner_id_idx   on quizzes (owner_id);
create index quizzes_subject_id_idx on quizzes (subject_id);
-- Partial index — only published quizzes appear in the library browser.
create index quizzes_published_idx  on quizzes (subject_id, difficulty) where status = 'published';

alter table quizzes enable row level security;

-- Published quizzes are publicly readable by any authenticated user.
create policy "quizzes_select_published"
  on quizzes
  for select
  to authenticated
  using (status = 'published');

-- Owners can read their own quizzes regardless of status.
create policy "quizzes_select_own"
  on quizzes
  for select
  to authenticated
  using (auth.uid()::text = owner_id);

create policy "quizzes_insert_authenticated"
  on quizzes
  for insert
  to authenticated
  with check (auth.uid()::text = owner_id);

-- Ownership check is here as a safety net. quizOwnership middleware
-- enforces this before the request reaches the database.
create policy "quizzes_update_own"
  on quizzes
  for update
  to authenticated
  using (auth.uid()::text = owner_id)
  with check (auth.uid()::text = owner_id);

create policy "quizzes_delete_own"
  on quizzes
  for delete
  to authenticated
  using (auth.uid()::text = owner_id);