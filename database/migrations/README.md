# Supabase migration guide

The SQL files in this directory are source-controlled; GitHub merges and application deployments do not apply them. For an existing project, compare the list below with that project's migration history and run only migrations that have not already been applied. Back up the database before applying schema or data changes.

## Application migrations, in dependency order

This sequence assumes the base Kyu-R schema already exists; the numbered files are application migrations, not a complete empty-PostgreSQL bootstrap.

Apply these migrations once, in this order, when setting up a database from the supported application schema. The profile visibility migration must run before the email-visibility restriction so its broader profile policy is replaced by the stricter own-account policy.

1. `20261128_quiz_integrity.sql` — adds deferred question and choice position constraints used by atomic quiz writes and version restoration.
2. `20261128_repair_admin_access_controls.sql` — adds Panelist, Final Defense, testing allowlist, and service-role prerequisites for admin operations.
3. `20261129_create_announcements.sql` — creates announcements.
4. `20261129_add_announcement_reactions_comments.sql` — adds announcement reactions and comments.
5. `20261129_add_announcement_comment_replies_likes.sql` — adds one-level replies and per-comment likes.
6. `20261129_announcement_author_like_indicator.sql` — records the announcement author's likes on comments and replies.
7. `20261129_atomic_admin_role_changes.sql` — installs transactional role changes and initial role invariants.
8. `20261129_preserve_role_invariants.sql` — adds last-Developer protection, role dependencies, and Student fallback rules.
9. `20261129_anonymize_deleted_accounts.sql` — adds account anonymization and its ownership/Developer safeguards.
10. `20261129_add_user_profile_visibility.sql` — adds public/private profile visibility.
11. `20261129_restrict_user_email_visibility.sql` — limits direct authenticated reads of user rows to the signed-in user's own row; public profile fields are served through the API.
12. `20261129_protect_game_and_answer_data.sql` — restricts direct reads of private room codes, answer keys, and explanations, and protects report moderation fields.
13. `20261129_server_only_table_writes.sql` — removes browser write access to protected tables so validated writes use the server API.
14. `20261129_atomic_quiz_ownership_transfer.sql` — adds transactional quiz ownership transfer.
15. `20261129_serialize_quiz_collaborator_cap.sql` — serializes the per-quiz collaborator cap.
16. `20261129_enforce_collaborator_owner.sql` — checks current ownership inside collaborator invite/removal transactions.
17. `20261129_atomic_room_caps.sql` — adds atomic multiplayer room-cap updates.
18. `20261129_fix_game_results_rls.sql` — replaces the recursive participant-read policy.
19. `20261129_idempotent_game_finalization.sql` — makes performance-record finalization idempotent.
20. `20261129_track_game_session_questions.sql` — records the exact question set and order for each game session and protects historical content.
21. `20261129_validate_published_game_sources.sql` — locks and validates published quiz sources during room creation.
22. `20261129_preserve_abandoned_game_history.sql` — preserves selected question content for sessions that later become abandoned.
23. `20261129_atomic_quiz_version_save.sql` — adds consistent quiz-version snapshots.
24. `20261129_auto_capture_quiz_versions.sql` — captures the pre-edit snapshot in the same transaction as quiz content changes.
25. `20261129_atomic_quiz_version_restore.sql` — adds transactional version restoration; apply after the version-save migration.
26. `20261129_enforce_quiz_owner_mutations.sql` — checks current ownership within quiz, question, and version mutation RPCs.
27. `20261129_fix_report_target_uniqueness.sql` — allows separate question reports in one quiz while preventing duplicate reports for one target.
28. `20261129_enforce_role_actor.sql` — checks the Developer actor and serializes last-Developer protection.
29. `20261129_cleanup_deleted_user_associations.sql` — removes account associations during anonymization and blocks new associations for deleted accounts.
30. `20261129_persist_player_question_order.sql` — stores each player's question order for Normal Mode review.
31. `20261130_remove_saved_quizzes.sql` — removes saved-quiz storage and its deletion-cleanup dependency. This permanently deletes existing saved-quiz bookmarks; review that impact before applying it to a database with saved bookmarks.
32. `20261130_add_global_leaderboard.sql` — adds a server-only aggregate for lifetime rankings.
33. `20261130_account_deletion_quiz_transfer.sql` — replaces anonymization with transactional quiz-owner succession; apply after the deleted-account cleanup and saved-quiz removal migrations.
34. `20261130000100_add_comment_report_target.sql` — adds announcement-comment report targets. Commit this migration before applying the next one because PostgreSQL cannot use a newly added enum value within the same transaction.
35. `20261130000200_add_announcement_comment_reports.sql` — adds announcement/comment target references and duplicate-report protection.
36. `20261130000300_preserve_announcement_comment_replies.sql` — preserves replies if a comment row is removed.
37. `20261130000400_soft_delete_announcement_comments.sql` — adds comment tombstones while retaining thread history.
38. `20261130000500_prune_deleted_announcement_comment_threads.sql` — prunes deleted comments after their surviving descendants are gone.
39. `20261130000600_add_notifications.sql` — creates notifications for announcement publishing and comment replies.
40. `20261130000700_enable_notification_realtime.sql` — publishes notification changes to Supabase Realtime.
41. `20261130000800_add_announcement_comments_disabled.sql` — lets Developers disable new discussion without deleting existing comments.
42. `20261130000900_add_room_question_minimum.sql` — seeds the Developer-managed minimum question pool for room creation.
43. `20261201000100_create_researcher_profiles.sql` — creates the researcher directory and account-linked profiles.
44. `20261201000200_add_researcher_academic_strand.sql` — adds an optional academic pathway field.
45. `20261201000300_clarify_researcher_academic_pathway.sql` — clarifies the field's meaning without renaming it or changing data.
46. `20261201000400_add_researcher_full_name.sql` — adds an optional researcher-provided public name.
47. `20261202000100_delete_completed_game_session.sql` — adds transactional deletion of completed game sessions and recalculates affected performance totals.
48. `20261202000200_restore_student_after_teacher_revocation.sql` — restores Student immediately when Teacher is revoked.
49. `20261202000300_auto_delete_expired_announcements.sql` — schedules removal of expired published announcements after a one-hour grace period.
50. `20261202000400_enable_announcement_comment_realtime.sql` — publishes discussion comment changes to Realtime.
51. `20261202000500_enable_announcement_comment_reaction_realtime.sql` — publishes comment deletion and reaction changes to Realtime.
52. `20261202000600_enable_announcement_realtime.sql` — publishes announcement and announcement-heart changes to Realtime.
53. `20261202000600_enable_quiz_realtime.sql` — publishes quiz, question, answer-choice, and language-link changes to Realtime.
54. `20261204000100_add_lan_multiplayer_grants.sql` — creates short-lived LAN room grants and server-to-cloud authorization.
55. `20261204000200_add_lan_server_configuration.sql` — stores Developer-managed LAN room and player limits.
56. `20261204000300_add_lan_room_participants.sql` — records LAN room hosts and participants.
57. `20261204000400_enforce_lan_room_capacity.sql` — enforces active room limits when grants are created.
58. `20261204000500_admit_lan_room_players_atomically.sql` — enforces room and server player caps during participant admission.
59. `20261223000100_enforce_admin_role_integrity_and_settings_access.sql` — reapplies final admin role invariants and restricts settings access.
60. `20261225000100_enforce_inherited_user_roles.sql` — repairs legacy role rows and enforces Developer → Researcher → Student inheritance before the storage conversion.
61. `20261225000200_store_user_roles_as_single_array.sql` — converts `user_roles` to one row per user with a PostgreSQL `text[]` role set, updates the role RPCs and account-deletion guard, and refreshes role-aware RLS and notification policies.

## Historical or conditional scripts

- `20261129_preserve_quiz_game_history.sql` is superseded by `20261129_track_game_session_questions.sql`. Skip it on a fresh setup. If it was applied earlier, the later migration replaces its deletion-protection function and triggers.
- `20261129_single_active_device_sessions.sql` was withdrawn. Do not apply it to a fresh setup. Apply `20261130_remove_single_active_device_sessions.sql` only if the withdrawn migration was previously applied.
- `repair_service_role_permissions.sql` is a targeted owner/admin repair for service-role grants and legacy quiz-language foreign-key metadata. It is not part of the ordered application migrations; use it only when those repairs are needed.
- `fix_existing_schema.sql` and `upsert_performance_record.sql` are legacy corrective scripts, not routine migrations. Review them against the target schema before use.

## After applying

- Redeploy or restart the server after schema changes so PostgREST can refresh its schema cache and the application can use the new RPCs.
- Keep the Supabase service-role key on the server only. Never place it in Vercel or browser configuration.
- Track applied migrations in the target project's migration history. This repository does not maintain an automated migration ledger.
- Do not rerun SQL solely because a deployment was repeated; some files are repeatable, but not all DDL or data changes are.
- Legacy questions with `created_by = NULL` cannot be attributed retroactively; account-deletion succession uses collaborator tenure unless newer question-author history exists.

## Troubleshooting: announcement comment deletion RPC is missing

If `DELETE /api/announcements/:announcementId/comments/:commentId` returns a PostgREST schema-cache error naming `public.delete_announcement_comment_and_prune(uuid, uuid, text)`, the application is calling the expected server-only RPC but the connected Supabase database does not currently expose that function to PostgREST.

1. In the Supabase project used by the running API, check the database migration history.
2. Confirm that `20261130000400_soft_delete_announcement_comments.sql` has been applied first.
3. If it has not already been applied, run the complete `20261130000500_prune_deleted_announcement_comment_threads.sql` migration from this directory in the Supabase SQL Editor. Do not create a differently typed overload or change the RPC argument names; the function signature is `(uuid, uuid, text)`.
4. Refresh PostgREST's schema cache with `NOTIFY pgrst, 'reload schema';` (or wait for the project's schema-cache refresh to complete).
5. Retry deleting a comment and confirm the API no longer returns the missing-function error.

Applying a migration to GitHub or deploying the API does not apply it to Supabase. Do not work around this error with a direct client-side table delete: the RPC performs the transactional tombstone/thread-pruning operation and is granted to `service_role` only.
