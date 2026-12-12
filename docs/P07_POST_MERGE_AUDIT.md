# P07 post-merge audit — 2026-12-12

## GitHub state and evidence
- PR #1 merged at 14:55:59 UTC to main b3a5abe; Vercel status success. Preview and production target configuration not independently verified.
- PR CI #24 (48987606225), head 16e5fde: success, including build. Local targeted job-98: 3/3 viewport cases passed.
- Main CI #25 (48988312490): TypeScript/lint pass, 544 Vitest pass, 2 failed, 16 offline skips; build skipped. Both failures in focused-study at 768/1280px, checking success foreground before style settled (expected rgb(4,120,87), got idle rgb(15,23,42)). Failure in prior PR CI #23 was immediate semantic color sampling, also timing-sensitive. Root cause is inferred from alternating failures and DOM/style evidence, not a proven browser-internal diagnosis.
- Audited all getComputedStyle occurrences in tracked tests/src. Hardened state-dependent success color/background/opacity, formula-to-example palette, motion preference checks with polling; unchanged expected colors/semantics. Static or capture-only reads retained. No arbitrary sleep/retry of whole test and no test removal.
- CI strict lint zero warnings, explicit offline DB setting and two workers aligned with isolated local runner. Local targeted job-99 is running; final result not yet confirmed.

## Release blocker — configured remote DB
Read-only HTTP probe using local configured public Supabase API (limit=0, no personal rows; no credential logged): profiles 200; learn_progress_snapshots 404 PGRST205. Thus the configured remote REST schema does not expose the new table. This may indicate unapplied migration or stale schema cache; actual deployed environment identity and SQL migration history not independently verified. Sync reads/writes fail safely, local data retained. Personal data export fails closed if this dataset query fails (no partial export). No production DB writes or migration attempted. Verify target, migration history, table/RLS/trigger and apply approved migration if absent, then verify API schema and authorized smoke tests. Do not silently omit the dataset. Public release rights/privacy gates remain open.

## Other checks
- npm audit --omit=dev --json returned 0 known vulnerabilities at time checked, not a penetration test.
- Prior isolated local full gate job-96 passed 546 offline tests, 24 live tests, 76 E2E; pgTAP 59 separately. Main CI does not cover live integration, SQL or authenticated E2E.
- Actual devices/audio, production authenticated flows and detailed rights/academic review are not re-certified. No changes to app logic, dependencies, migration or production environment in this audit.
