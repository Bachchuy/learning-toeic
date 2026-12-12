begin;
select plan(12);
insert into auth.users(instance_id,id,aud,role,email,encrypted_password,created_at,updated_at,raw_user_meta_data)
values
('00000000-0000-0000-0000-000000000000','33333333-3333-4333-8333-333333333333','authenticated','authenticated','pgtap-learn-a@example.com','hash',now(),now(),'{"full_name":"Learn A"}'),
('00000000-0000-0000-0000-000000000000','44444444-4444-4444-8444-444444444444','authenticated','authenticated','pgtap-learn-b@example.com','hash',now(),now(),'{"full_name":"Learn B"}');
select ok((select relrowsecurity from pg_class where oid='public.learn_progress_snapshots'::regclass),'RLS enabled');
select ok(not has_table_privilege('anon','public.learn_progress_snapshots','SELECT'),'anon cannot read');
set local role authenticated;
select set_config('request.jwt.claim.sub','33333333-3333-4333-8333-333333333333',true);
select set_config('request.jwt.claims','{"sub":"33333333-3333-4333-8333-333333333333","role":"authenticated"}',true);
select lives_ok($$insert into public.learn_progress_snapshots(id,snapshot,revision) values ('33333333-3333-4333-8333-333333333333','{"word_form":{"solved":{}}}',99)$$,'owner may create snapshot');
select is((select revision from public.learn_progress_snapshots),1,'insert revision server controlled');
select lives_ok($$update public.learn_progress_snapshots set snapshot='{"tenses":{"solved":{}}}' where revision=1$$,'owner may update matching revision');
select is((select revision from public.learn_progress_snapshots),2,'revision increments');
with changed as (update public.learn_progress_snapshots set snapshot='{}' where revision=1 returning 1) select is((select count(*) from changed),0::bigint,'stale revision cannot update');
select set_config('request.jwt.claim.sub','44444444-4444-4444-8444-444444444444',true);
select set_config('request.jwt.claims','{"sub":"44444444-4444-4444-8444-444444444444","role":"authenticated"}',true);
select is((select count(*) from public.learn_progress_snapshots),0::bigint,'other user cannot read');
with changed as (update public.learn_progress_snapshots set snapshot='{}' where id='33333333-3333-4333-8333-333333333333' returning 1) select is((select count(*) from changed),0::bigint,'other user cannot update');
select throws_ok($$insert into public.learn_progress_snapshots(id,snapshot) values ('44444444-4444-4444-8444-444444444444','[]')$$,'23514',null,'reject non-object snapshot');
select throws_ok($$insert into public.learn_progress_snapshots(id,snapshot) values ('33333333-3333-4333-8333-333333333333','{}')$$,'42501',null,'other user cannot create owner snapshot');
reset role;
delete from auth.users where id='33333333-3333-4333-8333-333333333333';
select is((select count(*) from public.learn_progress_snapshots where id='33333333-3333-4333-8333-333333333333'),0::bigint,'account deletion cascades');
select * from finish();
rollback;
