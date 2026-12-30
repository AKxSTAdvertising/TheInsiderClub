-- DROPZONE X integrity and query indexes (incremental hardening)
create unique index if not exists players_bgmi_player_id_uidx on public.players (bgmi_player_id);
create unique index if not exists squads_squad_code_uidx on public.squads (upper(squad_code));
create unique index if not exists squad_members_squad_player_uidx on public.squad_members (squad_id, player_id);
create unique index if not exists leaderboard_match_squad_uidx on public.leaderboard_entries (match_id, squad_id);
create unique index if not exists registrations_tournament_user_uidx on public.registrations (tournament_id, user_id);
create index if not exists registrations_status_submitted_idx on public.registrations (status, submitted_at desc);
create index if not exists payments_status_created_idx on public.payment_submissions (status, created_at desc);
create index if not exists matches_tournament_schedule_idx on public.matches (tournament_id, scheduled_at);
create index if not exists leaderboard_published_idx on public.leaderboard_entries (match_id, is_published, points desc);
create index if not exists verification_queue_idx on public.verification_requests (status, created_at desc);
create index if not exists audit_logs_created_idx on public.audit_logs (created_at desc);
