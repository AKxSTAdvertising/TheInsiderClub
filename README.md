# THE INSIDER CLUB — DROPZONE X

A multi-module tournament operations platform for the THE INSIDER CLUB gaming community.

**Brand line:** DROP IN. FIGHT HARD. WIN BIG.

## Project status

- [x] Dedicated Supabase project created in India.
- [x] Core database foundation created for tournaments, players, squads, registrations, payments, matches, results, announcements, verification and audit logs.
- [x] Row Level Security enabled on every public table.
- [x] Private match-room credential storage separated from the public Data API.
- [ ] Admin authentication and first owner provisioning.
- [ ] Public player registration portal.
- [ ] Admin module screens connected to live data.
- [ ] Payment reconciliation and Telegram announcement integration.
- [ ] End-to-end security and workflow tests.
- [ ] Production deployment.

The current `index.html` is an initial navigation/UI shell. It is **not yet a live application** and does not submit or save records. Do not treat preview placeholders as real tournament data.

## Product modules

1. Command Center
2. Tournaments
3. Registrations
4. Squads & Players
5. Player Verification and Roster Change Requests
6. Matches & Room Operations
7. Payments
8. Leaderboard & Results
9. Announcements
10. Reports
11. Staff, Roles, Audit Logs and Settings

## Supabase

Project ref: `wpaonslxwmblaflxxibo`  
Region: `ap-south-1` (India)  
Project URL: `https://wpaonslxwmblaflxxibo.supabase.co`

Dashboard: https://supabase.com/dashboard/project/wpaonslxwmblaflxxibo

Use environment variables locally and in the deployment provider:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (server-side only; never expose to browser/client code)

See [supabase/README.md](supabase/README.md) for the database model and security boundaries. A safe template is provided in `.env.example`.

## Security principles

- All public-schema tables have RLS enabled.
- Public visitors can read only published tournament information, match schedule data, published announcements and published results.
- Player submissions are scoped to the signed-in player.
- Staff-only actions are checked in database policies, not just hidden in the UI.
- Role and account activation fields are not writable by players.
- Payment status and registration approval are staff-controlled.
- Match room credentials live in a non-exposed schema and must be accessed through a secure server-side workflow.
- Never commit service-role keys, database passwords, tokens, UPI credentials or room passwords.

## Development

The platform is being built in separate modules. Keep the public player experience and private admin operations separate. Do not merge to `main` or deploy to production until authentication, permissions, workflows and tests have been reviewed.
