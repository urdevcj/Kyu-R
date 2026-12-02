# Supabase migration order

These SQL files are source-controlled only. Merging or deploying the application does **not** execute them. Apply each required migration once in the Supabase SQL Editor, in the dependency order below, and confirm it completes before moving to the next file.

## Required order

1. `20261128_quiz_integrity.sql` — establishes the deferred question/choice position constraints used by atomic quiz writes and version restoration.
2. `20261128_repair_admin_access_controls.sql` — ensures the Panelist role, Final Defense settings, testing allowlist, and required service-role table grants exist before the admin role RPC is installed.
3. `20261129_create_announcements.sql` — creates the announcement tables.
4. `20261129_add_announcement_reactions_comments.sql` — adds announcement reactions, comments, and their RPCs; requires the announcement tables.
5. `20261129_add_announcement_comment_replies_likes.sql` — adds one-level threaded replies and per-comment likes; requires the announcement comments migration.
6. `20261129_announcement_author_like_indicator.sql` — identifies when the announcement creator likes a comment or reply; requires the comment-reactions migration.
7. `20261129_atomic_admin_role_changes.sql` — installs the transactional role grant/revoke RPC and role invariants.
8. `20261129_preserve_role_invariants.sql` — reapplies the role RPC with last-Developer protection, Developer/Researcher dependency checks, and automatic Student fallback if a role revocation would otherwise leave an account roleless.
9. `20261129_anonymize_deleted_accounts.sql` — installs the account-deletion anonymization RPC and blocks deletion while the user still owns quizzes or holds the Developer role.
10. `20261129_restrict_user_email_visibility.sql` — removes direct authenticated reads of other users' private email addresses; public profile fields remain available through the API.
11. `20261129_protect_game_and_answer_data.sql` — removes direct browser reads of private room codes, published answer keys, and question explanations, and prevents direct report moderation-field spoofing.
12. `20261129_server_only_table_writes.sql` — removes client-side write policies from protected application tables so validation, moderation, and atomic changes must pass through the server API.
13. `20261129_atomic_quiz_ownership_transfer.sql` — installs transactional quiz ownership transfer.
14. `20261129_serialize_quiz_collaborator_cap.sql` — serializes the per-quiz collaborator limit.
15. `20261129_enforce_collaborator_owner.sql` — verifies the current owner inside collaborator invite/removal transactions, closing stale-owner races with ownership transfer.
16. `20261129_atomic_room_caps.sql` — installs atomic room-cap settings updates.
17. `20261129_fix_game_results_rls.sql` — replaces the recursive participant-read policy with a security-definer check.
18. `20261129_idempotent_game_finalization.sql` — installs idempotent performance-record finalization.
19. `20261129_track_game_session_questions.sql` — creates durable session-question ordering, the game-session creation RPC, and historical-content protections. The application now requires this migration to create new rooms.
20. `20261129_validate_published_game_sources.sql` — verifies and locks selected questions and their quizzes so room creation cannot race with quiz unpublishing.
21. `20261129_preserve_abandoned_game_history.sql` — keeps selected question content immutable when a game has started and is later marked abandoned.
22. `20261129_atomic_quiz_version_save.sql` — installs consistent version snapshots.
23. `20261129_auto_capture_quiz_versions.sql` — records a pre-edit snapshot inside the same transaction as quiz, question, answer-choice, and language mutations.
24. `20261129_atomic_quiz_version_restore.sql` — installs version restoration and calls the save RPC from step 20, so it must run after that migration.
25. `20261129_enforce_quiz_owner_mutations.sql` — redefines quiz, question, and version mutation RPCs to verify the current owner under the same row lock, closing ownership-transfer races.
26. `20261129_fix_report_target_uniqueness.sql` — allows distinct question reports within the same quiz while preventing duplicate reports for the same quiz target.
27. `20261129_enforce_role_actor.sql` — reapplies the role RPC with a transaction-locked Developer actor check and serialized last-Developer protection.
28. `20261129_cleanup_deleted_user_associations.sql` — removes reactions, collaborator access, allowlist entries, and performance records when anonymizing an account; prevents deleted accounts from receiving quiz ownership or new performance records.
29. `20261129_persist_player_question_order.sql` — stores each participant's actual question order for Normal Mode review and restricts those records to server-side access.
30. `20261130_remove_single_active_device_sessions.sql` — removes the optional single-device enforcement tables and RPCs. Apply this cleanup migration if `20261129_single_active_device_sessions.sql` was previously applied; it does not affect Firebase authentication or game sessions.
32. `20261130_add_global_leaderboard.sql` — installs a server-only aggregate query for lifetime rankings from completed game results; only public profiles are listed.
31. `20261130_remove_saved_quizzes.sql` — drops the saved-quiz collection and removes the saved-quiz cleanup dependency from account anonymization. This permanently deletes existing saved-quiz bookmarks.
33. `20261130_account_deletion_quiz_transfer.sql` — records question authorship for new questions and replaces account anonymization with transactional quiz-owner succession. Apply after `20261129_cleanup_deleted_user_associations.sql` and after `20261130_remove_saved_quizzes.sql` if that migration has been applied; it redefines the final anonymization RPC to preserve quizzes and their history.
34. `20261130000100_add_comment_report_target.sql` — adds the `comment` value to the report target enum. Apply after the base reports schema exists and commit this migration before applying the next one, because PostgreSQL does not allow a newly added enum value to be used until its transaction commits.
35. `20261130000200_add_announcement_comment_reports.sql` — adds announcement/comment target references, consistency checks, and per-user duplicate-report protection. Apply after the announcement comments and report tables exist and after step 34.
36. `20261130000300_preserve_announcement_comment_replies.sql` — changes the self-referencing reply foreign key to `ON DELETE SET NULL` as a safeguard against losing replies if a comment row is physically removed. Apply after the threaded-replies migration.
37. `20261130000400_soft_delete_announcement_comments.sql` — adds comment tombstones. Deleting a comment now hides its author and content while retaining its row and every descendant in the same thread. Visible comment totals exclude deleted comments. Apply after step 36.
38. `20261130000500_prune_deleted_announcement_comment_threads.sql` — permanently removes deleted comments when they have no surviving descendants, recursively prunes deleted leaf replies and now-empty deleted ancestors, and returns the exact removed IDs to the client. Apply after step 37.
39. `20261130000600_add_notifications.sql` — creates the in-app notification inbox, automatically notifies audience-eligible users when an announcement is published, and notifies the author of a comment when someone replies to it. Apply after the announcement and threaded-comment migrations (steps 3–6) and after the user-role schema exists.
40. `20261130000700_enable_notification_realtime.sql` — adds the notifications table to the Supabase Realtime publication so the server can relay inserts and read-state changes to authenticated Socket.IO user rooms. Apply after step 39; if Realtime is disabled for the project, enable it in Supabase before expecting push updates.
41. `20261130000800_add_announcement_comments_disabled.sql` — adds a per-announcement switch that blocks new comments and replies without deleting existing discussion history. Apply after the base announcements migration (step 3).
42. `20261130000900_add_room_question_minimum.sql` — seeds the Developer-managed minimum question pool for multiplayer room creation (default 50). Apply before deploying the room-minimum setting code.\n43. `20261201000100_create_researcher_profiles.sql` — creates the database-backed researcher directory, linking researcher-specific public information to an existing Kyu-R account while keeping account identity in `users`. Apply before deploying the researcher profile editor and directory API.
44. `20261201000200_add_researcher_academic_strand.sql` — adds an optional, general academic-strand field to student researcher profiles. Apply after step 43 and before deploying the updated editor and API.
45. `20261201000300_clarify_researcher_academic_pathway.sql` — updates the database column description to clarify that the existing optional field accepts any applicable track, strand, pathway, or program label. Apply after step 44; no data or column rename is required.
46. `20261201000400_add_researcher_full_name.sql` — adds an optional researcher-provided full name. When provided, it is included in the public researcher profile. Apply after step 45 and before deploying the updated researcher editor and API.
47. `20261202000100_delete_completed_game_session.sql` — adds a Developer-only transactional operation for deleting one completed game session, cascading its participant results, answers, history, and question-order records while recalculating affected lifetime performance totals. Apply before deploying the session-deletion API.
48. `20261202000200_restore_student_after_teacher_revocation.sql` — restores the Student role immediately when Teacher is revoked, even if the account retains other roles. Apply after the role-invariant migrations.
49. `20261202000400_enable_announcement_comment_realtime.sql` — adds announcement comments to the Supabase Realtime publication so the server can broadcast discussion changes to connected clients. Apply before expecting live discussion updates.
50. `20261202000500_enable_announcement_comment_reaction_realtime.sql` — enables full-row Realtime events for comment deletions and adds per-comment hearts to the Realtime publication, allowing the server to refresh open discussions when comments or likes change. Apply after step 49 and before expecting live comment deletion and reaction updates.
51. `20261202000600_enable_quiz_realtime.sql` — adds quizzes, questions, answer choices, and quiz-language links to Supabase Realtime with full-row change data, allowing the server to relay quiz creation, edits, publishing, unpublishing, and deletion to open library, creator-list, detail, and editor views. Apply before expecting live quiz updates.

## Superseded migration

`20261129_preserve_quiz_game_history.sql` is superseded by step 17, which replaces its deletion guard with the session-question-aware implementation. If it has not already been applied, skip it. If it was applied earlier, step 17 replaces its function and triggers.

## After applying

- Restart/redeploy the server after all migrations complete so PostgREST can refresh its schema cache and the application uses the new RPCs.
- The browser client does not write directly to protected tables; all such writes go through the server API using the service role.
- Do not manually run the SQL files repeatedly unless the file explicitly supports reapplication; most use `CREATE OR REPLACE` or `IF NOT EXISTS`, but that does not make every DDL operation universally repeatable.
- Keep a record of which migrations were applied. The repository does not currently maintain an automated migration ledger.
- The account-deletion quiz-transfer migration intentionally leaves legacy questions with `created_by = NULL`; these cannot be reliably attributed retroactively. For those quizzes, collaborator tenure (`joined_at`) determines succession unless newer question-author history exists.
