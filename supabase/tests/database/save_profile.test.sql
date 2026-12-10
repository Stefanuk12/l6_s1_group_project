-- save_profile (PRO-2 to PRO-5): saves everything together, and only ever the caller's own profile
begin;
create extension if not exists pgtap with schema extensions;
select plan(13);

insert into auth.users (id, email, raw_user_meta_data) values
  ('a0000000-0000-4000-8000-000000000001', 'vol@test.dev', '{"full_name": "Val Volunteer"}'),
  ('a0000000-0000-4000-8000-000000000002', 'other@test.dev', '{"full_name": "Olly Other"}');
insert into public.availability (user_id, weekday, period) values
  ('a0000000-0000-4000-8000-000000000001', 1, 'morning'),
  ('a0000000-0000-4000-8000-000000000002', 2, 'evening');

-- signed out
set local role anon;
select throws_ok(
  $$select public.save_profile('X', '', '{}', '{}', '{}', '[]', 1::smallint, 1::smallint, false)$$,
  '42501',
  null,
  'a signed-out visitor cannot call it'
);
reset role;

-- act as the volunteer
set local role authenticated;
select set_config(
  'request.jwt.claims', '{"sub": "a0000000-0000-4000-8000-000000000001", "role": "authenticated"}', true
);

select lives_ok(
  $$select public.save_profile(
    '  Val Vole  ', ' Gateshead ', '{admin,events}', '{Beach}',
    (select array_agg(id) || array_agg(id) from public.skills where name in ('Driving', 'Email')),
    '[{"weekday": 6, "period": "morning"}, {"weekday": 6, "period": "morning"}, {"weekday": 7, "period": "evening"}]',
    6::smallint, 2::smallint, true
  )$$,
  'a volunteer saves their profile, repeats are ignored'
);
select results_eq(
  'select full_name, location, interests::text, areas, on_break from public.profiles',
  $$values ('Val Vole', 'Gateshead', '{admin,events}', '{Beach}'::text[], true)$$,
  'details are trimmed and saved'
);
select results_eq(
  'select hours_per_week::int, sessions_per_month::int from public.capacity',
  'values (6, 2)',
  'limits are saved'
);
select results_eq(
  'select s.name from public.user_skills as u inner join public.skills as s on u.skill_id = s.id order by s.name',
  $$values ('Driving'), ('Email')$$,
  'skills are replaced'
);
select results_eq(
  'select weekday::int, period::text from public.availability order by weekday',
  $$values (6, 'morning'), (7, 'evening')$$,
  'availability is replaced'
);

-- a bad value anywhere rolls the whole save back
select throws_ok(
  $$select public.save_profile('Val', '', '{}', '{}', '{}', '[]', 41::smallint, 2::smallint, false)$$,
  '23514',
  null,
  'too many hours is refused'
);
select throws_ok(
  $$select public.save_profile('   ', '', '{}', '{}', '{}', '[]', 4::smallint, 2::smallint, false)$$,
  '23514',
  null,
  'a blank name is refused'
);
select throws_ok(
  $$select public.save_profile('Val', '', '{}', '{}', '{}', '[{"weekday": 8, "period": "morning"}]',
    4::smallint, 2::smallint, false)$$,
  '23514',
  null,
  'an eighth weekday is refused'
);
select is((select full_name from public.profiles), 'Val Vole', 'a refused save changes nothing');
select lives_ok(
  $$select public.save_profile('Val', '  ', '{}', '{}', '{}', '[]', 4::smallint, 2::smallint, false)$$,
  'everything optional can be cleared'
);
select is((select location from public.profiles), null, 'a blank location is stored as not set');

reset role;
select results_eq(
  $$select weekday::int from public.availability where user_id = 'a0000000-0000-4000-8000-000000000002'$$,
  'values (2)',
  'other people''s rows are untouched'
);

select * from finish(); -- noqa: AM04
rollback;
