-- on its own so the access exclusive lock on skills ends with this migration's transaction
set local lock_timeout = '2s';

alter table public.skills
  add column description text not null default '' check (char_length(description) <= 100);
