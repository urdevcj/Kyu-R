-- Adds a Developer-managed minimum question pool for multiplayer room creation.
-- Existing behavior is preserved with a default minimum of 50 questions.

insert into public.admin_settings (key, value)
values ('room_question_minimum', jsonb_build_object('minimum', 50))
on conflict (key) do nothing;

