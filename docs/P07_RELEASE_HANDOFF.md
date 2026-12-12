# P07 — Release handoff and go/no-go checklist

Date: 2026-12-12. Scope: Learning TOEIC internal candidate, branch dev. No production operations authorized by this document.

## Evidence and version
- Baseline dev: c04f6cd. Local main is 19 commits behind that baseline, with no unique commits on local main at the time checked. This is not a statement about remote main.
- Latest complete offline run job-92: 535 passed, 4 failed, 16 deliberate offline skips. All four failing contracts corrected and targeted job-95 passed 6/6.
- Isolated final combined gate job-96: exit 0; production build PASS (31/31 static-generation tasks), TypeScript and strict lint PASS, offline Vitest 80/80 suites (546 pass, 16 deliberate offline skips), live integration 24/24, full E2E 76/76. SHA-256 parity on 57 changed source/test/SQL files verified before completion. Log: %TEMP%/toeic-p07-final-gate.log. Install reported deprecated ESLint 9.39.5 and pending lifecycle-script approvals for esbuild/unrs-resolver; no dependency change performed.
- pgTAP 59/59 and cloud-sync focused E2E 8/8 passed on local stack in earlier runs. See P07_RELEASE_CANDIDATE.md.
- Do not publish or deploy the working tree directly. After combined gate succeeds, verify the tested source equals the intended commit, review staged files for credentials and unrelated changes, commit to dev, and record SHA. Check remote divergence before any merge.

## Staging and production order (not executed)
1. Obtain owner approval for the scope, confirm approved content assets and target environment. Review CONTENT_RIGHTS_REGISTER.md, RC02_PRIVACY_LIFECYCLE.md, RC03_LOCAL_RELEASE_GATE.md and WP11_RELEASE_COMPLIANCE.md.
2. Use a separate staging database and application. Verify environment identity, existing migration history, backup/restore readiness, and rollback app artifact. Never point synthetic tests at production.
3. On staging apply migration 20261212000001_learn_progress_snapshots.sql before deploying the app. Verify the table, owner RLS, grants, revision trigger, and account deletion cascade. Test authenticated read/save, stale-revision rejection, cross-device restore and personal export. The old app does not depend on this additive table.
4. Verify the staging build using the approved commit and correct environment; run device/audio/accessibility checks and smoke tests. Get explicit production release approval.
5. Only on the approved production target, apply the migration before the new application. New personal export and progress API depend on the table. Verify schema and privileges, then deploy the approved app artifact. Perform non-destructive smoke tests with an authorized test account.
6. If app rollback is necessary, revert the app artifact to the prior compatible version; preserve the additive table and existing snapshots. Do not drop or reverse the table automatically. Database recovery requires a separate reviewed plan.
7. Verify monitoring, privacy-safe logs, support and retention policy. Record deployment SHA, migration ID and outcomes.

## Decision boundaries
- Internal technical acceptance: GO; final combined local gate passed. Public release remains NO-GO.
- Public distribution: NO-GO until outstanding content rights, privacy and operational requirements are approved. The mock question origin was owner-attested, but the four curated decks (3,233 rows), grammar provenance, media and other assets still have unresolved register entries. No new rights determination was made here.
- Pedagogy: first-pass review only, not independent validation of every item or measured learner outcomes.
- Sync: manual backup/restore, whole-snapshot replacement with explicit confirmation, no automatic merge.
- CI currently checks typecheck, lint, offline tests and build on main/PR; it does not replace the local live DB/pgTAP/full E2E gate.
