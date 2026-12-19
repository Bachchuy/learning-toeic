# V04E integration gate — 2026-12-13
Scope: local preview container, synthetic data only, no production, no persistent migration, no commit/push/deploy.

## SQL gate PASS
Repro: python scripts/test-fsrs-concurrency.py. Job-122 schema-only restore initially failed due to postgres permission on log_min_messages; disposable DB removed. Job-123 exit 0 using local supabase_admin for schema dump/restore with original ownership. No learner rows copied. Verified upgrade of legacy synthetic row (only learning_steps=0 added), pgTAP contract, two concurrent real connections (second observed waiting on Lock in pg_stat_activity), exactly one successful write / one STALE_CARD / one history row. Injected trigger failure proves schedule rollback and no extra history. Database dropped in finally. This is local schema validation, not an authenticated REST/E2E test.

## Regression repairs
Full offline npm run test -- --maxWorkers=1 (job-121) revealed two visual asset catalogue regressions from V02 Essential gloss updates. Reviewed 38 exact new gloss aliases against old illustrations; retain both old and new keys, no substring matching, no change to corpus. Ingredient alias already mapped to same scene for another deck; preserve exact original key and test source by word+scene rather than object identity. Two originally failing focused tests pass after patch (2/2). Full suite was stopped after prolonged focused-study execution, not green. Browser asset tests passed in initial run before aliases; no full final rerun yet.
Updated stale authenticated golden path to exercise actual New enrollment and Good via UI, then assert persisted steps/reps/history. Updated legacy live integration RPC fixtures to v2 contract. Neither authenticated E2E nor live REST integration executed: existing preview schema deliberately not persistently migrated. TypeScript and scoped strict ESLint PASS, git diff --check PASS (CRLF warnings).
Offline final targeted suite: 10 files, 61 passed, 16 live DB cases skipped. Previous V04BD browser suite 11/11 PASS; not a full final combined rerun.
Business rules §4.6b updated to supersede OQ-2 due to revised scheduling contract.
## Gate verdict
SQL concurrency and atomicity PASS. Focused regression PASS, full offline suite INCOMPLETE, authenticated E2E / live REST INCOMPLETE. Release HOLD. Remaining: complete full suite, test migration + app in coordinated isolated authenticated environment, verify actual user workflows and legacy population; resolve learning-content rights and design QA gates from V01–V03. No push or deploy.
