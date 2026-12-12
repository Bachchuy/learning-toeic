-- Private, optional account snapshot; not a scored attempt or mastery record.
create table public.learn_progress_snapshots (
 id uuid primary key references auth.users(id) on delete cascade,
 snapshot jsonb not null check (jsonb_typeof(snapshot) = 'object' and octet_length(snapshot::text) <= 524288),
 revision integer not null default 1 check (revision > 0),
 updated_at timestamptz not null default now()
);
alter table public.learn_progress_snapshots enable row level security;
revoke all on public.learn_progress_snapshots from anon, authenticated;
grant select, insert, update on public.learn_progress_snapshots to authenticated;
create policy learn_snapshot_select on public.learn_progress_snapshots for select to authenticated using ((select auth.uid()) = id);
create policy learn_snapshot_insert on public.learn_progress_snapshots for insert to authenticated with check ((select auth.uid()) = id);
create policy learn_snapshot_update on public.learn_progress_snapshots for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
-- The application uses insert or conditional UPDATE WHERE revision = expected.
-- Enforce monotonically increasing revisions and server timestamps even for own-row direct writes.
create function public.learn_snapshot_revision_guard() returns trigger language plpgsql set search_path = '' as $$
begin
 if tg_op = 'INSERT' then new.revision := 1;
 else new.revision := old.revision + 1;
 end if;
 new.updated_at := now();
 return new;
end;
$$;
revoke all on function public.learn_snapshot_revision_guard() from public, anon, authenticated;
create trigger learn_snapshot_revision before insert or update on public.learn_progress_snapshots for each row execute function public.learn_snapshot_revision_guard();
