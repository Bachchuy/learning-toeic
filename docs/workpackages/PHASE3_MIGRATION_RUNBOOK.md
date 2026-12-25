# Phase 3 — Migration Rehearsal & Production Runbook

Date: 2026-12-25. Scope: ephemeral CI Postgres rehearsal and a proposed zero-downtime order for a later, separately authorized Production rollout. This document is **not authorization to access or change Production**.

## 1. Migration inventory

The following three migrations are present in the repository and have not been applied to the target Production project (verify the target's migration history before any rollout):

| Migration | Change | Compatibility note |
|---|---|---|
| `20261212000001_learn_progress_snapshots.sql` | Adds private `learn_progress_snapshots`, owner-only RLS policies, a 512 KiB object-size guard, server-managed revision/timestamp trigger. | Additive new table; application sync is user-triggered. |
| `20261213000001_fsrs_learning_steps_and_cas.sql` | Adds `review_cards.learning_steps`, creates privileged `record_card_review_v2`, and revokes execution on legacy `record_card_review_atomic` as the final statement. | The last revoke is a coordinated release lock; do not apply it before the new app is live. |
| `20261213000002_normalized_review_topic.sql` | Adds generated `vocab_entries.review_topic` and `(user_id, review_topic)` index. | Additive derived column and index; preserves `metadata`. |

## 2. CI rehearsal

GitHub Actions runs a disposable Supabase stack on an Ubuntu runner, separately from every Supabase project slot:

1. Start ephemeral local Supabase in the runner.
2. `supabase db reset --no-seed` replays all repository migrations from an empty local DB.
3. `supabase test db` runs all four tracked pgTAP suites.
4. A transaction-scoped SQL smoke check verifies the normalized-topic index and generated values (`{}` → `Chung`, whitespace topic → `Chung`, padded `Finance` → `Finance`), then rolls back its synthetic fixtures.
5. `supabase stop --no-backup` runs even when a prior step fails.

This proves migrations and tests work against the CI Supabase/Postgres version. It does **not** verify the current Production schema, its data, provider settings, backups, latency, or deployed app configuration.

## 3. Production rollout — only after explicit owner approval

> [!CAUTION]
> Do not paste service-role keys or database passwords into chat, source control, CI logs, or a public issue. Never run the final legacy-RPC revoke before the new app deployment has succeeded. First inspect the target project's migration history and take/verify a restorable backup.

### Pre-flight

- Confirm the exact Supabase Production project and Vercel Production project out-of-band.
- Verify a recent Supabase backup or take an approved `pg_dump`; confirm restore procedure and window.
- Compare `supabase_migrations.schema_migrations` to these exact migration versions. Do not rerun blindly if any are already recorded.
- Review the CI rehearsal and confirm no concurrent schema changes are in flight.

### Step A — Additive SQL before app deployment

In the Supabase SQL Editor for the explicitly confirmed target only:

1. Apply `20261212000001_learn_progress_snapshots.sql` if it is not already applied.
2. Apply `20261213000002_normalized_review_topic.sql` if it is not already applied.
3. Apply the additive portion of `20261213000001_fsrs_learning_steps_and_cas.sql`: the `learning_steps` column/check and `record_card_review_v2` function with its revoke/grant statements.
4. **Omit the final statement** that revokes execution on `record_card_review_atomic` at this point. The currently deployed app may still depend on that RPC.
5. Verify the new column/table/function/index exist and run read-only schema checks before moving on.

### Step B — Deploy compatible application

- With a separately approved release, merge `dev` into `main` and wait for the Vercel Production deployment to complete successfully.
- Confirm deployment commit and runtime health. Do not proceed if the deployment or `/review` fails.

### Step C — Lock the legacy RPC after deployment

After the new application is confirmed live, run the exact final `REVOKE ALL ON FUNCTION public.record_card_review_atomic(uuid,uuid,int,numeric,numeric,timestamptz,timestamptz,int,int,int,int,numeric,numeric,timestamptz,timestamptz) FROM PUBLIC,anon,authenticated,service_role;` statement from `20261213000001_fsrs_learning_steps_and_cas.sql`.

Then smoke-test authenticated `/review` (load due cards and submit one synthetic/authorized review), `/vocab` (load and save a controlled test item if approved), and `/learn` (load and record local progress). Confirm no answer data is exposed to client roles.

## 4. Rollback notes

- Stop immediately on any unexpected schema, permission, or app error. Preserve logs without secrets.
- The additive table, generated column, and index are not automatically removed during app rollback. Prefer rolling the application back to a compatible build; **do not drop data-bearing objects** as a reflex.
- The final RPC revoke is reversible only by restoring the intended grant after confirming the old application needs it and the security owner approves. Do not blindly restore execution for `PUBLIC` or `anon`; determine the minimum intended role from the deployed RPC contract.
- If a schema restore is required, follow the verified backup restore procedure and coordinate app/database versions. This runbook does not authorize a Production rollback or migration by itself.

## 5. Explicit boundaries

CI rehearsal is ephemeral and does not consume another hosted Supabase slot. Production application, migration, backup, or deployment operations remain gated on a separate explicit release approval.
