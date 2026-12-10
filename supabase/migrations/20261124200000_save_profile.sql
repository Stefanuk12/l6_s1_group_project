-- skills are reference data, so they live here rather than in the seed (the hosted project needs them too)
insert into public.skills (name, description) values
  ('Teamwork', 'Working well with others'),
  ('Event organising', 'Planning a community day'),
  ('Event setup', 'Setting up and packing away'),
  ('Driving', 'Holding a valid driving licence'),
  ('First aid', 'Trained in first aid'),
  ('Photography', 'Taking photos to promote our work'),
  ('Spreadsheets', 'Using spreadsheets and documents'),
  ('Data entry', 'Keeping volunteer records up to date'),
  ('Email', 'Answering volunteer emails'),
  ('Social media', 'Sharing our work online')
on conflict (name) do update set description = excluded.description;

/*
  saves the whole "edit profile" form in one transaction, so a failure part way through changes nothing.
  security invoker = rls still applies, so a user can only ever save their own profile.
*/
create function public.save_profile(
  p_full_name text,
  p_location text,
  p_interests public.role_type[],
  p_areas text[],
  p_skill_ids bigint[],
  p_availability jsonb,
  p_hours_per_week smallint,
  p_sessions_per_month smallint,
  p_on_break boolean
)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  me uuid := (select auth.uid());
begin
  update public.profiles set
    full_name = trim(p_full_name),
    location = nullif(trim(p_location), ''),
    interests = p_interests,
    areas = p_areas,
    on_break = p_on_break
  where id = me;

  if not found then
    raise exception 'Not signed in.' using errcode = '42501';
  end if;

  update public.capacity set
    hours_per_week = p_hours_per_week,
    sessions_per_month = p_sessions_per_month
  where user_id = me;

  delete from public.user_skills where user_id = me;
  insert into public.user_skills (user_id, skill_id)
  select distinct me, s.skill_id from unnest(p_skill_ids) as s (skill_id);

  delete from public.availability where user_id = me;
  insert into public.availability (user_id, weekday, period)
  select distinct me, slot.weekday, slot.period
  from jsonb_to_recordset(p_availability) as slot (weekday smallint, period public.day_period);
end;
$$;

revoke execute on function public.save_profile(
  text, text, public.role_type[], text[], bigint[], jsonb, smallint, smallint, boolean
) from public, anon;
grant execute on function public.save_profile(
  text, text, public.role_type[], text[], bigint[], jsonb, smallint, smallint, boolean
) to authenticated;
