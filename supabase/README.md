# Supabase database foundation

Project ref: `wpaonslxwmblaflxxibo` (India, `ap-south-1`).

## Tables

### Public schema (all 12 tables have RLS enabled)

- `profiles` — auth-linked user profile and staff role.
- `tournaments` — event format, entry fee, prize pool, dates and lifecycle.
- `players` — IGN, BGMI Player ID and optional linked account.
- `squads` — squad name, code, leader and approval/lock status.
- `squad_members` — roster membership and substitute role.
- `registrations` — solo/squad entries and review state.
- `payment_submissions` — UPI reference, proof path and manual review state.
- `matches` — match schedule, map and operational state.
- `leaderboard_entries` — placement, kills, points and publication state.
- `announcements` — in-app/Telegram announcement content.
- `verification_requests` — identity and roster-change requests.
- `audit_logs` — database-triggered operational activity.

### Private schema

- `private.match_secrets` — encrypted room ID/password ciphertext. This schema is not exposed to the client Data API and has no client grants. Do not store plaintext room credentials here; add a server-side encryption/decryption workflow before using it.

## Access model

- `private.is_staff()` is the database-side staff authorization helper.
- New Auth users receive a `player` profile through an Auth trigger.
- Player profile updates are restricted to display name, Telegram username and avatar.
- Players cannot set their own role, approve registrations, verify payments or publish results.
- Tournament, match, announcement and leaderboard publishing are staff-controlled.
- Public reads are limited to published records.
- Squad roster changes should go through verification requests; direct client updates to roster membership are not granted.
- Audit triggers record changes to operational tables.

## Important provisioning step

No staff member has been promoted to `owner` yet. After the owner account signs up, promote the verified account from a trusted server-side/admin session only. Never let the browser update `profiles.role` or `profiles.is_active`.

## Before production

1. Add version-controlled migration files from the canonical schema.
2. Add automated RLS tests for allow/deny cases (anon, player, squad leader, moderator, admin, owner).
3. Add server-side encrypted room-secret access with strict eligibility checks and release-time validation.
4. Configure Storage buckets and private proof uploads.
5. Add CAPTCHA/rate limits to public sign-up and registration endpoints.
6. Verify audit coverage and staff permission matrix.
7. Run Supabase security and performance advisors after the full app is connected.
