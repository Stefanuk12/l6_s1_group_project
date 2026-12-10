-- seed the db with the same values from the figma and some supabase stuff too

-- the next given weekday (1 = monday) in uk time, 2 to 8 days away so invitations (24h notice) still make sense
create function pg_temp.next_day(weekday int, time_of_day time, plus_days int default 0)
returns timestamptz
language sql
stable
as $$
  select (
    (d + 2 + (weekday - extract(isodow from d + 2)::int + 7) % 7 + plus_days) + time_of_day::time
  ) at time zone 'Europe/London'
  from (select (now() at time zone 'Europe/London')::date as d) as today
$$;

create temporary table seed_people (id uuid, email text, full_name text) on commit drop;

insert into seed_people values
  ('00000000-0000-4000-8000-000000000001', 'jane@example.com', 'Jane Smith'),
  ('00000000-0000-4000-8000-000000000002', 'sam@example.com', 'Sam Taylor'),
  ('00000000-0000-4000-8000-000000000003', 'priya@example.com', 'Priya Mehta'),
  ('00000000-0000-4000-8000-000000000004', 'dana@example.com', 'Dana Lewis'),
  ('00000000-0000-4000-8000-000000000005', 'alex@example.com', 'Alex Park'),
  ('00000000-0000-4000-8000-000000000006', 'jo@example.com', 'Jo Reed'),
  ('00000000-0000-4000-8000-000000000007', 'lee@example.com', 'Lee Khan'),
  ('00000000-0000-4000-8000-000000000008', 'mina@example.com', 'Mina Hughes');

insert into seed_people
select
  ('00000000-0000-4000-8000-0000000001' || lpad(n::text, 2, '0'))::uuid,
  'volunteer' || n || '@example.com',
  'Volunteer ' || n
from generate_series(1, 27) as n;

insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, email_change, email_change_token_new, recovery_token
)
select
  '00000000-0000-0000-0000-000000000000', id, 'authenticated', 'authenticated', email,
  extensions.crypt('Password1!', extensions.gen_salt('bf')), now(),
  '{"provider":"email","providers":["email"]}', jsonb_build_object('full_name', full_name), now(), now(),
  '', '', '', ''
from seed_people;

insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
select
  gen_random_uuid(), id, id::text, jsonb_build_object('sub', id::text, 'email', email), 'email', now(), now(), now()
from seed_people;

update public.profiles set role = 'organiser', location = 'Newcastle upon Tyne'
where id = '00000000-0000-4000-8000-000000000002';

update public.profiles set
  location = 'Newcastle upon Tyne',
  interests = '{litter_picking,admin,events}',
  areas = '{Beach,"City centre",Parks}'
where id = '00000000-0000-4000-8000-000000000001';

update public.capacity set hours_per_week = 4, sessions_per_month = 3
where user_id = '00000000-0000-4000-8000-000000000001';

insert into public.user_skills (user_id, skill_id)
select '00000000-0000-4000-8000-000000000001', id from public.skills
where name in ('Spreadsheets', 'Email', 'First aid');

insert into public.availability (user_id, weekday, period)
select '00000000-0000-4000-8000-000000000001', d, p::public.day_period
from (values (6, 'morning'), (7, 'morning'), (3, 'afternoon'), (6, 'afternoon'),
             (1, 'evening'), (3, 'evening'), (5, 'evening')) as a (d, p);

-- the people on the "suggested volunteers" screen: priya, jo and mina fit, dana clashes with alex, lee is on a break
update public.profiles set location = 'Newcastle upon Tyne', interests = '{litter_picking}'
where id in (
  '00000000-0000-4000-8000-000000000003', '00000000-0000-4000-8000-000000000004',
  '00000000-0000-4000-8000-000000000005', '00000000-0000-4000-8000-000000000006',
  '00000000-0000-4000-8000-000000000007', '00000000-0000-4000-8000-000000000008'
);

update public.profiles set on_break = true where id = '00000000-0000-4000-8000-000000000007';

insert into public.user_skills (user_id, skill_id)
select u.id::uuid, s.id
from (values ('00000000-0000-4000-8000-000000000004'), ('00000000-0000-4000-8000-000000000006')) as u (id)
cross join public.skills as s
where s.name = 'First aid';

insert into public.availability (user_id, weekday, period)
select a.id::uuid, a.weekday, a.period::public.day_period
from (values
  ('00000000-0000-4000-8000-000000000003', 6, 'morning'),
  ('00000000-0000-4000-8000-000000000004', 6, 'morning'),
  ('00000000-0000-4000-8000-000000000005', 6, 'morning'),
  ('00000000-0000-4000-8000-000000000005', 1, 'evening'),
  ('00000000-0000-4000-8000-000000000006', 6, 'morning'),
  ('00000000-0000-4000-8000-000000000006', 3, 'evening'),
  ('00000000-0000-4000-8000-000000000007', 6, 'morning'),
  ('00000000-0000-4000-8000-000000000007', 6, 'afternoon'),
  ('00000000-0000-4000-8000-000000000008', 6, 'morning'),
  ('00000000-0000-4000-8000-000000000008', 7, 'morning')) as a (id, weekday, period);

insert into public.pair_rules (user_id, other_user_id, kind) values
  ('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000003', 'together'),
  ('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000004', 'not_same_time'),
  ('00000000-0000-4000-8000-000000000003', '00000000-0000-4000-8000-000000000005', 'together'),
  ('00000000-0000-4000-8000-000000000005', '00000000-0000-4000-8000-000000000003', 'together'),
  ('00000000-0000-4000-8000-000000000004', '00000000-0000-4000-8000-000000000005', 'not_same_time');

insert into public.opportunities
  (id, title, description, role_type, format, place, starts_at, ends_at, capacity, status, created_by)
values
  ('10000000-0000-4000-8000-000000000001', 'Tynemouth beach clean',
   'Help clear litter from Longsands beach. Gloves and pickers provided.',
   'litter_picking', 'outdoor', 'Longsands, Tynemouth',
   pg_temp.next_day(6, '10:00'), pg_temp.next_day(6, '12:00'),
   15, 'open', '00000000-0000-4000-8000-000000000002'),
  ('10000000-0000-4000-8000-000000000002', 'Volunteer admin support',
   'Keep the rota and volunteer records up to date.',
   'admin', 'remote', 'Microsoft Teams',
   pg_temp.next_day(3, '18:00'), pg_temp.next_day(3, '20:00'),
   9, 'open', '00000000-0000-4000-8000-000000000002'),
  ('10000000-0000-4000-8000-000000000003', 'Charity gala support',
   'Welcome guests and run the raffle at our annual gala.',
   'events', 'office', 'Civic Centre, Newcastle',
   pg_temp.next_day(6, '19:00', 14), pg_temp.next_day(6, '22:00', 14),
   20, 'open', '00000000-0000-4000-8000-000000000002');

-- 28 different people across the three sessions
insert into public.signups (opportunity_id, user_id) values
  ('10000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000005');

insert into public.signups (opportunity_id, user_id)
select o.id::uuid, ('00000000-0000-4000-8000-0000000001' || lpad(n::text, 2, '0'))::uuid
from (values
  ('10000000-0000-4000-8000-000000000001', 1, 11),
  ('10000000-0000-4000-8000-000000000002', 8, 11),
  ('10000000-0000-4000-8000-000000000003', 8, 27)) as o (id, first, last)
cross join lateral generate_series(o.first, o.last) as n;
