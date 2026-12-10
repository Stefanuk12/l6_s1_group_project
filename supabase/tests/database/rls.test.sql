/*
  test rls via pgtap

  cheat sheet:
  - plan(13) = tell pgtap that there is 13 tests
  - `$$` used when query has single quotes

  - `set_config` = self explanatory
  - `results_eq` = make sure return same rows and order
  - `is_empty` = make sure the query evals to empty
  - `throws_ok` = should error with a specific error code/message
  - `lives_ok` = runs with no error
  - `is` = both values are equal. note: is(null, null) is true
  - `ok` = check is true
*/

begin;
create extension if not exists pgtap with schema extensions;
select plan(13);

-- populate table with test data
insert into auth.users (id, email, raw_user_meta_data) values
  ('a0000000-0000-4000-8000-000000000001', 'vol@test.dev', '{"full_name": "Val Volunteer"}'),
  ('a0000000-0000-4000-8000-000000000002', 'other@test.dev', '{"full_name": "Olly Other"}'),
  ('a0000000-0000-4000-8000-000000000003', 'org@test.dev', '{"full_name": "Orla Organiser"}');
update public.profiles set role = 'organiser' where id = 'a0000000-0000-4000-8000-000000000003';

insert into public.pair_rules (user_id, other_user_id, kind) values
  ('a0000000-0000-4000-8000-000000000002', 'a0000000-0000-4000-8000-000000000001', 'not_same_time');
insert into public.opportunities (id, title, role_type, format, starts_at, ends_at, capacity, status, created_by) values
  ('b0000000-0000-4000-8000-000000000001', 'Published', 'admin', 'remote', now(), now() + interval '1 hour', 5, 'open',
   'a0000000-0000-4000-8000-000000000003'),
  ('b0000000-0000-4000-8000-000000000002', 'Draft', 'admin', 'remote', now(), now() + interval '1 hour', 5, 'draft',
   'a0000000-0000-4000-8000-000000000003');
insert into public.signups (opportunity_id, user_id) values
  ('b0000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000002');

-- some triggers
select is(
  (select full_name from public.profiles where id = 'a0000000-0000-4000-8000-000000000001'),
  'Val Volunteer',
  'sign-up trigger creates a profile from user metadata'
);
select is(
  (select role::text from public.profiles where id = 'a0000000-0000-4000-8000-000000000001'),
  'volunteer',
  'new users start as volunteers'
);
select ok(
  exists (select 1 from public.capacity where user_id = 'a0000000-0000-4000-8000-000000000001'),
  'sign-up trigger creates default limits'
);

-- act as the volunteer
set local role authenticated;
select set_config(
  'request.jwt.claims', '{"sub": "a0000000-0000-4000-8000-000000000001", "role": "authenticated"}', true
);

select results_eq(
  'select id from public.profiles',
  $$values ('a0000000-0000-4000-8000-000000000001'::uuid)$$,
  'a volunteer reads only their own profile'
);
select is_empty(
  'select 1 from public.pair_rules',
  'a volunteer cannot read pair rules other people set about them'
);
select is_empty(
  'select 1 from public.signups',
  'a volunteer cannot read other people''s sign-ups'
);
select results_eq(
  $$select title from public.opportunities where created_by = 'a0000000-0000-4000-8000-000000000003'$$,
  $$values ('Published')$$,
  'a volunteer does not see drafts'
);
select throws_ok(
  $$update public.profiles set role = 'organiser' where id = 'a0000000-0000-4000-8000-000000000001'$$,
  '42501',
  null,
  'a volunteer cannot make themselves an organiser'
);
select lives_ok(
  $$update public.profiles set location = 'Gateshead' where id = 'a0000000-0000-4000-8000-000000000001'$$,
  'a volunteer can edit their own details'
);
select throws_ok(
  $$insert into public.opportunities (title, role_type, format, starts_at, ends_at, capacity)
    values ('Mine', 'admin', 'remote', now(), now() + interval '1 hour', 3)$$,
  '42501',
  null,
  'a volunteer cannot post an opportunity'
);
select is(
  (select full_name from public.people(array['a0000000-0000-4000-8000-000000000002'::uuid])),
  'Olly Other',
  'people() gives a volunteer other people''s names'
);

-- act as the organiser
select set_config(
  'request.jwt.claims', '{"sub": "a0000000-0000-4000-8000-000000000003", "role": "authenticated"}', true
);

select is(
  (select count(*)::int from public.signups where opportunity_id = 'b0000000-0000-4000-8000-000000000001'),
  1,
  'an organiser reads sign-ups for rostering'
);
select lives_ok(
  $$insert into public.opportunities (title, role_type, format, starts_at, ends_at, capacity)
    values ('New one', 'events', 'office', now(), now() + interval '1 hour', 3)$$,
  'an organiser can post an opportunity'
);

select * from finish(); -- noqa: AM04
rollback;
