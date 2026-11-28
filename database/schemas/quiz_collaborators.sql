create table if not exists quiz_collaborators (
  quiz_id     uuid        not null references quizzes(id) on delete cascade,
  user_id     text        not null references users(id)  on delete cascade,
  invited_by  text        not null references users(id)  on delete restrict,
  joined_at   timestamptz not null default (now()),
  primary key (quiz_id, user_id)
);

-- Owner + 7 collaborators maximum. Enforced in the application layer first;
-- trigger is the hard guarantee.
create or replace function enforce_collaborator_cap()
returns trigger
language plpgsql
as $$
declare
  collaborator_count integer;
begin
  perform 1
  from quizzes
  where id = new.quiz_id
  for update;

  if not found then
    raise exception 'Quiz not found.';
  end if;

  select count(*) into collaborator_count
  from quiz_collaborators
  where quiz_id = new.quiz_id;

  if collaborator_count >= 7 then
    raise exception 'Collaborator cap reached. A quiz can have at most 7 collaborators.';
  end if;

  return new;
end;
$$;

create trigger quiz_collaborators_cap
  before insert on quiz_collaborators
  for each row
  execute function enforce_collaborator_cap();

-- A collaborator cannot be the quiz owner.
create or replace function enforce_collaborator_not_owner()
returns trigger
language plpgsql
as $$
begin
  if exists (
    select 1 from quizzes
    where id = new.quiz_id
      and owner_id = new.user_id
  ) then
    raise exception 'Quiz owner cannot be added as a collaborator.';
  end if;

  return new;
end;
$$;

create trigger quiz_collaborators_not_owner
  before insert on quiz_collaborators
  for each row
  execute function enforce_collaborator_not_owner();

create index quiz_collaborators_quiz_id_idx  on quiz_collaborators (quiz_id);
create index quiz_collaborators_user_id_idx  on quiz_collaborators (user_id);

alter table quiz_collaborators enable row level security;

-- Collaborators can see who else is on the quiz.
create policy "quiz_collaborators_select_participant"
  on quiz_collaborators
  for select
  to authenticated
  using (
    auth.uid()::text = user_id
    or exists (
      select 1 from quizzes
      where quizzes.id = quiz_collaborators.quiz_id
        and quizzes.owner_id = auth.uid()::text
    )
  );

-- Only the quiz owner can invite collaborators.
create policy "quiz_collaborators_insert_owner"
  on quiz_collaborators
  for insert
  to authenticated
  with check (
    exists (
      select 1 from quizzes
      where quizzes.id = quiz_collaborators.quiz_id
        and quizzes.owner_id = auth.uid()::text
    )
  );

-- Only the quiz owner can remove collaborators.
create policy "quiz_collaborators_delete_owner"
  on quiz_collaborators
  for delete
  to authenticated
  using (
    exists (
      select 1 from quizzes
      where quizzes.id = quiz_collaborators.quiz_id
        and quizzes.owner_id = auth.uid()::text
    )
  );