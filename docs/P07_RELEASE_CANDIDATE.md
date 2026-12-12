# P07 — Release candidate acceptance (2026-12-12)

## Scope and change control
Internal candidate on dev; final combined technical gate PASS. No remote push or deployment. Local database only; migration 20261212000001 applied to CLI local stack at 127.0.0.1:54322. No production database mutation. This is a gated candidate, not a release approval.

## Closed or improved gates
- P06 final typecheck, targeted strict ESLint and 4/4 Chromium adaptive tests (job-84): PASS.
- Historical P01 E2E: updated stale question fixture selector and adapted the learn UX case to guided study. The isolated production snapshot before cloud sync (job-85) built successfully, 72/74 E2E passed with no skipped cases. Grammar golden path passed at both widths. Remaining two failures shared a selector expecting AGREE inside a form although the cue is in the question. Corrected selector to the actual visible cue; latest guided E2E passes at both widths (job-90). All 8/8 focused authenticated E2E tests passed on the cloud-sync production build.
- P02 account snapshots: new RLS-protected table, server-controlled revision/timestamp, explicit upload/download, optimistic revision checks, local snapshot comparison before replacement, opt-in UI. Local progress remains independent of practice attempts/mastery. No automatic merge or background sync. Include snapshots in personal data export and delete via auth.users cascade. Update privacy copy.
- Server-side schema extracted into pure module reused by client. Authenticated API verifies account identity; own-row access only, payload bounds; safe error messages.
- Latest isolated production build including /api/learn-progress: PASS (job-90). Cross-device restore and stale revision/account isolation passed at both 1280px and 360px. Desktop privacy export and deletion also passed.
- pgTAP: 59/59 PASS (job-91), including 12 snapshot assertions: ownership, RLS, revision, stale update, cross-account insert/read/update denial, invalid shape, cascade.
- TypeScript and ESLint zero warnings passed with sync implementation (job-88); focused unit tests 24/24 PASS (job-93), including server boundary with mocked DB, V1/V2 adaptive records, completion and export.
- git diff --check PASS.

## Remaining release gates
1. Latest isolated build + focused authenticated E2E: PASS, 8/8, job-90, log %TEMP%/toeic-p07-sync-e2e.log. Includes sync across two browser contexts, stale revision conflict, session isolation, guided learning and privacy export/deletion. Full combined local gate subsequently passed in job-96.
2. Full offline Vitest job-92: 535 passed, 4 failed, 16 skipped (offline integration), 79 files. Four failures were stale test contracts: third pgTAP file and roadmap topic links with query parameters and module links. Fixed assertions to recognize all three SQL files and count unique topic pathnames while retaining coverage of all 16 topics. Targeted rerun job-95: 6/6 PASS, including Chromium 360/768/1280. Updated release script to include changed SQL fixtures/migrations, docs/scripts and enforce zero lint warnings. Final isolated combined gate job-96: exit 0. Production build (31/31 static-generation tasks), strict TypeScript and ESLint zero warnings PASS; offline Vitest 80/80 files, 546 passed, 16 deliberate offline skips; live integration 24/24; Playwright 76/76, no skipped or failed E2E. Before completion, SHA-256 comparison confirmed all 57 changed source/test/SQL files matched the isolated worktree. Temporary worktree was removed. Log: %TEMP%/toeic-p07-final-gate.log. Separate pgTAP run remains 59/59.
3. Manual backup selection replaces whole snapshot after confirmation; not automatic conflict merge. P02 is scoped to manual cross-device transfer, not continuous background synchronization.
4. P03/04/05 first passes are not independent item-level content signoff, real learner trial or exhaustive accessibility review.
5. Production migration must precede deploy of the application that reads this table (including personal export). Do not run migration against linked production during local acceptance.
6. Technical GO for internal candidate checkpoint on dev. Public merge/push/deploy remain gated by owner-approved release scope, content rights and operational checks.

## Repro
- npm run typecheck
- npm run lint -- --max-warnings 0
- npm run test -- --maxWorkers=1
- npx --yes supabase@3.6.0 migration up --local
- npx --yes supabase@3.6.0 test db
- node scripts/check-release-local.cjs learn
- node scripts/check-release-local.cjs all
