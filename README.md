# THE INSIDER CLUB — DROPZONE X

**DROP IN. FIGHT HARD. WIN BIG.**  
A multi-module BGMI tournament operations portal.

## Implemented in this branch

- React + Vite application with separate routed modules.
- Supabase email magic-link authentication and profile role lookup.
- Role-aware navigation for player, moderator, admin and owner.
- Database-backed operations overview counts.
- Tournament creation (draft/published).
- Player registration submission (solo/squad).
- Squad and player records view.
- Identity / roster verification request submission.
- Payment submission with private proof upload bucket.
- Staff approve/reject controls for registrations, payments and verification requests.
- Match creation and schedule view (room credentials intentionally hidden).
- Leaderboard/results view.
- Announcements saved in-app (Telegram delivery not connected).
- Reports/audit log view, staff view and account settings view.
- Supabase RLS remains the source of truth for permissions.

## Supabase project

- Project ref: `wpaonslxwmblaflxxibo`
- Region: India (`ap-south-1`)
- URL: `https://wpaonslxwmblaflxxibo.supabase.co`

## Local setup

1. Install Node.js 20+.
2. Copy `.env.example` to `.env.local`.
3. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`.
4. Run `npm install`, then `npm run dev`.
5. Run `npm run build` before deployment.

Only the Supabase publishable key belongs in browser configuration. Never expose a service-role key in a `VITE_` variable or commit secrets.

## Important remaining production integrations

- Configure Auth email delivery / SMTP and enable leaked-password protection in Supabase Auth.
- Add server-side encrypted match-room secret write/read/release endpoints; browser must never query private secrets.
- Connect Telegram Bot API through a server-side Edge Function and store its token as a secret.
- Add payment reconciliation, refund/cancellation workflows, and signed proof review URLs.
- Implement complete squad roster/member management and tested roster-lock transaction.
- Add audit-safe admin actions for leaderboard publishing, tournament lifecycle and staff role changes.
- Add automated RLS and end-to-end tests, accessibility review and deployment configuration.

## Current safety boundary

This branch is a working application foundation, not a claim of fully production-ready tournament operations. Telegram delivery, room credential release, payment settlement/refunds, full roster-lock enforcement and end-to-end tests are not complete. Keep this branch separate from `main` until those items are implemented and verified.

## Deployed Edge Functions

- `telegram-publish`: authenticated staff-only Telegram announcement publisher.
- `match-room-access`: staff writes AES-256-GCM encrypted room credentials; approved tournament participants can retrieve after the release timestamp.

Before using these functions, add the following values in Supabase Dashboard → Edge Functions → Secrets:
- `TELEGRAM_BOT_TOKEN` — Telegram bot token (keep private).
- `TELEGRAM_CHAT_ID` — target group/channel chat ID.
- `ROOM_SECRET` — base64-encoded 32 cryptographically random bytes. Keep it private and back it up securely; losing it makes existing room credentials unrecoverable.

Do not put these values in GitHub, browser environment variables, or chat messages. The deployed functions return a clear configuration error until required secrets exist.
