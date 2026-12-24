# RC-03 — Reproducible release gate & local performance — 2026-12-11

Scope approved: local release verification, representative synthetic SQL benchmark, operational staging checklist. No actual remote staging or production deployment, no schema changes. Owner-attested original mock questions recorded separately.

## Repeatable local check
Start an isolated Supabase CLI local stack from repository root (existing project id learning-toeic):
```bat
npx --yes supabase@3.6.0 start -x realtime,storage-api,imgproxy,postgres-meta,studio,edge-runtime,logflare,vector,supavisor
node scripts/check-release-local.cjs all
npx --yes supabase@3.6.0 test db
npx --yes supabase@3.6.0 stop --project-id learning-toeic
```
Runner modes: all, e2e, privacy, desktop, mobile. The runner requires existing loopback Supabase URL on port 54321, reads local CLI status without printing keys, creates a detached disposable worktree, copies allowlisted application/test changes (not .env.local), installs locked dependencies, builds with explicit local environment and launches production server on 127.0.0.1:3001. Port 3000 reserved for HSK; no reuse of arbitrary server. Worktree removed on normal completion/failure. Existing test safety guard unchanged. Separate CLI lifecycle intentional; no destructive reset, no automatic migration/push. Install may use network (prefer-offline). Synthetic test fixtures only; run sequentially on this local stack. Do not run against shared staging or production. SIGKILL/host shutdown may require manual removal of only that generated worktree.

## Synthetic SQL benchmark
```bat
type scripts\benchmark-rc03.sql | docker exec -i supabase_db_learning-toeic psql -U postgres -d postgres -v ON_ERROR_STOP=1
```
100,000 artificial attempts and 100,000 reviews (20 synthetic users x 5,000 rows), temp tables and indexes only, transaction rolled back. Query shapes model current ARM inputs with existing indexes; aggregate query uses row_number per tag and exact lifetime counts. No real user records, no permanent schema changes.
- Exact parity: 0 differing rows across 16 topics.
- Seven warm repetitions: per-topic SQL reference median 5.008 ms; aggregate median 5.530 ms. EXPLAIN ANALYZE aggregate execution 8.008 ms. Not equivalent to 32 REST requests; no network, RLS, concurrent traffic, serialization or production row distribution included. No demonstrated SQL execution speedup. Potential fewer network round trips; do not replace ARM path without RLS-safe RPC and actual end-to-end measurement.
- Review timeline query, one EXPLAIN ANALYZE each: existing shape scans 95,000 unrelated rows; execution 20.001 ms. Temporary index (user_id, reviewed_at, id) reduced execution to 3.648 ms (~5.48x) with 5,000 matching rows, bitmap scan + sort. This is a candidate, not measured production speed. Additional write/storage cost not measured. No migration applied; profile actual data distribution and approve migration before changing deployed DB.
- No concurrency/load test of app server, cold-start or real network benchmark. Existing export row/byte caps reduce risk but export rate limiting/streamed memory bound need evaluation for high-volume deployment. Current WP07 request count 32 per 16 tags remains unchanged.

## Final local release evidence
- Isolated runner all mode exit 0: production build 31/31 prerender tasks, typecheck/lint pass, Vitest 52/52 suites (412 passed, 16 deliberate offline skips), live integration 24/24, complete Playwright 68/68 passed in one invocation (2.7 minutes). Both desktop/mobile privacy lifecycle cases passed. Separate local pgTAP 47/47 pass.
- Temporary worktree removed; local Supabase stopped with volume preserved; hsknest-app-1 remains running. No remote staging, deployment or migration.
- Runner's staged-change snapshot improvement was syntax-checked after this invocation; the invocation itself exercised the original unstaged/untracked snapshot path on the current all-unstaged working tree.

## Staging / launch checklist (not yet executed remotely)
- [ ] Owner approves content manifest, including non-exam text/media sources; no unauthorized material served or bundled.
- [ ] Create a separate staging Supabase project and separate application environment; never use production credentials or real learner data for tests. Restrict access. Verify migration history, RLS and privileged function grants on staging. Set only staging keys and callback origins; check OAuth, reset flow, mail sender.
- [ ] Confirm provider data retention, backup policy, support/contact and appropriate privacy disclosures; test export/delete lifecycle and browser-scope handling.
- [ ] Run release gates and actual 360/768/1280 device QA, keyboard and screen reader checks; listen to real audio and complete Listening exam. Verify upstream failure and local voice absent states.
- [ ] Measure Dashboard/Stats p50/p95 at representative load, pool usage, request volume and review index candidate; approve performance migration separately. Do not infer production capacity from temporary SQL benchmark.
- [ ] Define monitoring for 5xx/latency/auth failures/upstream rate-limit, privacy-safe logs and alert owner. Confirm backups and exercise restore in isolated staging; record release SHA, configuration and rollback target. Roll back app artifact without blindly rolling back data migrations.
- [ ] Final go/no-go owner review. No public deployment until blockers closed.
