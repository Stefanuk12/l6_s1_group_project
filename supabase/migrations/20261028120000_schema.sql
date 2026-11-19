/*
  supabase asks for lowercase, snake-case, etc so that's why things are like this

  cheat sheet:
  - `refrences {table}` = foreign key
  - `on delete cascade` = delete all rows that references this key (across tables)
  - `check` = checks directly on the row level
  - `generated always` = we can never set it manually
  - `as identity` = use pg built-in identity sequence
  - `<>` = not equal
  - `security definer` = use perms of postgres basically (the definer)

  references:
  - https://supabase.com/docs/guides/auth/managing-user-data
*/

create type public.user_role as enum ('volunteer', 'organiser');
create type public.role_type as enum ('litter_picking', 'admin', 'events', 'fundraising');
create type public.day_period as enum ('morning', 'afternoon', 'evening');
create type public.pair_kind as enum ('together', 'not_same_time');

create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  full_name text not null check (char_length(full_name) between 1 and 100),
  location text check (char_length(location) <= 100),
  role public.user_role not null default 'volunteer',
  interests public.role_type[] not null default '{}',
  areas text[] not null default '{}',
  on_break boolean not null default false,
  show_in_availability boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.skills (
  id bigint generated always as identity primary key,
  name text not null unique check (char_length(name) between 1 and 50)
);

create table public.user_skills (
  user_id uuid not null references public.profiles on delete cascade,
  skill_id bigint not null references public.skills on delete cascade,
  primary key (user_id, skill_id)
);

create table public.availability (
  user_id uuid not null references public.profiles on delete cascade,
  weekday smallint not null check (weekday between 1 and 7),
  period public.day_period not null,
  primary key (user_id, weekday, period)
);

create table public.capacity (
  user_id uuid primary key references public.profiles on delete cascade,
  hours_per_week smallint not null default 4 check (hours_per_week between 0 and 40),
  sessions_per_month smallint not null default 3 check (sessions_per_month between 0 and 31)
);

create table public.pair_rules (
  user_id uuid not null references public.profiles on delete cascade,
  other_user_id uuid not null references public.profiles on delete cascade,
  kind public.pair_kind not null,
  primary key (user_id, other_user_id, kind),
  check (user_id <> other_user_id)
);

create index on public.user_skills (skill_id);
create index on public.pair_rules (other_user_id);

-- security definer needed to avoid rls recursion
create function public.is_organiser()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'organiser'
  );
$$;

-- build profile via sql as recommended by supabase docs
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(new.email, '@', 1))
  );
  insert into public.capacity (user_id) values (new.id);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- rls hides seeing other profiles, so this narrowly returns other people
create function public.people(ids uuid[])
returns table (id uuid, full_name text, role public.user_role)
language sql
stable
security definer
set search_path = ''
as $$
  select p.id, p.full_name, p.role from public.profiles p where p.id = any (ids);
$$;

revoke execute on function public.is_organiser() from public, anon;
revoke execute on function public.people(uuid[]) from public, anon;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
grant execute on function public.is_organiser() to authenticated;
grant execute on function public.people(uuid[]) to authenticated;

-- rls below

alter table public.profiles enable row level security;
alter table public.skills enable row level security;
alter table public.user_skills enable row level security;
alter table public.availability enable row level security;
alter table public.capacity enable row level security;
alter table public.pair_rules enable row level security;

create policy "Read own profile, organisers read all" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()) or (select public.is_organiser()));

create policy "Update own profile" on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- users can't change their roles, but everything else is fine
revoke update on public.profiles from authenticated, anon;
grant update (full_name, location, interests, areas, on_break, show_in_availability)
  on public.profiles to authenticated;

create policy "Anyone signed in reads skills" on public.skills
  for select to authenticated
  using (true);

create policy "Read own skills, organisers read all" on public.user_skills
  for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_organiser()));

create policy "Add own skills" on public.user_skills
  for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy "Remove own skills" on public.user_skills
  for delete to authenticated
  using (user_id = (select auth.uid()));

create policy "Read own availability, organisers read all" on public.availability
  for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_organiser()));

create policy "Add own availability" on public.availability
  for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy "Remove own availability" on public.availability
  for delete to authenticated
  using (user_id = (select auth.uid()));

create policy "Read own capacity, organisers read all" on public.capacity
  for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_organiser()));

create policy "Update own capacity" on public.capacity
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "Read own pair rules, organisers read all" on public.pair_rules
  for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_organiser()));

create policy "Add own pair rules" on public.pair_rules
  for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy "Remove own pair rules" on public.pair_rules
  for delete to authenticated
  using (user_id = (select auth.uid()));

create type public.opportunity_format as enum ('outdoor', 'office', 'remote');
create type public.opportunity_status as enum ('draft', 'open', 'cancelled');
create type public.signup_status as enum ('joined', 'waitlisted', 'cancelled');

create table public.opportunities (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 120),
  description text not null default '' check (char_length(description) <= 4000),
  role_type public.role_type not null,
  format public.opportunity_format not null,
  place text not null default '' check (char_length(place) <= 200),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  capacity smallint not null check (capacity between 1 and 500),
  status public.opportunity_status not null default 'draft',
  created_by uuid default auth.uid() references public.profiles on delete set null,
  created_at timestamptz not null default now(),
  check (ends_at > starts_at)
);

create table public.signups (
  opportunity_id uuid not null references public.opportunities on delete cascade,
  user_id uuid not null references public.profiles on delete cascade,
  status public.signup_status not null default 'joined',
  reason text check (char_length(reason) <= 100),
  note text check (char_length(note) <= 1000),
  created_at timestamptz not null default now(),
  primary key (opportunity_id, user_id)
);

create index on public.opportunities (starts_at);
create index on public.opportunities (created_by);
create index on public.signups (user_id);

alter table public.opportunities enable row level security;
alter table public.signups enable row level security;

create policy "Volunteers read published, organisers read all" on public.opportunities
  for select to authenticated
  using (status <> 'draft' or (select public.is_organiser()));

create policy "Organisers create" on public.opportunities
  for insert to authenticated
  with check ((select public.is_organiser()));

create policy "Organisers edit" on public.opportunities
  for update to authenticated
  using ((select public.is_organiser()))
  with check ((select public.is_organiser()));

create policy "Organisers delete" on public.opportunities
  for delete to authenticated
  using ((select public.is_organiser()));

create policy "Read own sign-ups, organisers read all" on public.signups
  for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_organiser()));
