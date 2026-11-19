-- seed the db with the same values from the figma and some supabase stuff too

create temporary table seed_people (id uuid, email text, full_name text) on commit drop;

insert into seed_people values
  ('00000000-0000-4000-8000-000000000001', 'jane@example.com', 'Jane Smith'),
  ('00000000-0000-4000-8000-000000000002', 'sam@example.com', 'Sam Okafor'),
  ('00000000-0000-4000-8000-000000000003', 'priya@example.com', 'Priya Mehta'),
  ('00000000-0000-4000-8000-000000000004', 'dana@example.com', 'Dana Lewis'),
  ('00000000-0000-4000-8000-000000000005', 'alex@example.com', 'Alex Park');

insert into seed_people
select
  ('00000000-0000-4000-8000-0000000001' || lpad(n::text, 2, '0'))::uuid,
  'volunteer' || n || '@example.com',
  'Volunteer ' || n
from generate_series(1, 30) as n;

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

insert into public.skills (name) values
  ('Spreadsheets'), ('Email'), ('First aid'), ('Driving'), ('Social media'), ('Event setup');

insert into public.user_skills (user_id, skill_id)
select '00000000-0000-4000-8000-000000000001', id from public.skills
where name in ('Spreadsheets', 'Email', 'First aid');

insert into public.availability (user_id, weekday, period)
select '00000000-0000-4000-8000-000000000001', d, p::public.day_period
from (values (6, 'morning'), (7, 'morning'), (3, 'afternoon'), (6, 'afternoon'),
             (1, 'evening'), (3, 'evening'), (5, 'evening')) as a (d, p);

insert into public.pair_rules (user_id, other_user_id, kind) values
  ('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000003', 'together'),
  ('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000004', 'not_same_time');

insert into public.opportunities
  (id, title, description, role_type, format, place, starts_at, ends_at, capacity, status, created_by)
values
  ('10000000-0000-4000-8000-000000000001', 'Tynemouth beach clean',
   'Help clear litter from Longsands beach. Gloves and pickers provided.',
   'litter_picking', 'outdoor', 'Longsands, Tynemouth',
   date_trunc('day', now()) + interval '5 days 10 hours', date_trunc('day', now()) + interval '5 days 13 hours',
   15, 'open', '00000000-0000-4000-8000-000000000002'),
  ('10000000-0000-4000-8000-000000000002', 'Volunteer admin support',
   'Keep the rota and volunteer records up to date.',
   'admin', 'remote', 'Online',
   date_trunc('day', now()) + interval '2 days 18 hours', date_trunc('day', now()) + interval '2 days 20 hours',
   9, 'open', '00000000-0000-4000-8000-000000000002'),
  ('10000000-0000-4000-8000-000000000003', 'Charity gala support',
   'Welcome guests and run the raffle at our annual gala.',
   'events', 'office', 'Civic Centre, Newcastle',
   date_trunc('day', now()) + interval '19 days 19 hours', date_trunc('day', now()) + interval '19 days 23 hours',
   20, 'open', '00000000-0000-4000-8000-000000000002');

insert into public.signups (opportunity_id, user_id)
select '10000000-0000-4000-8000-000000000001', ('00000000-0000-4000-8000-0000000001' || lpad(n::text, 2, '0'))::uuid
from generate_series(1, 12) as n;

insert into public.signups (opportunity_id, user_id)
select '10000000-0000-4000-8000-000000000002', ('00000000-0000-4000-8000-0000000001' || lpad(n::text, 2, '0'))::uuid
from generate_series(9, 12) as n;

insert into public.signups (opportunity_id, user_id)
select '10000000-0000-4000-8000-000000000003', ('00000000-0000-4000-8000-0000000001' || lpad(n::text, 2, '0'))::uuid
from generate_series(11, 30) as n;
