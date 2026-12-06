-- Run this once in the Supabase SQL editor.

create table if not exists public.pulls (
  id           uuid primary key,
  owner        text        not null,
  player_name  text        not null,
  card_type    text        not null,
  special_type text,                              -- which special, where it is one
  value        bigint      check (value >= 0),    -- null until someone looks the price up
  estimated    boolean     not null default false,-- value is a stand-in, not looked up
  pack         text        not null default 'normal',
  tradeable    boolean     not null,
  pulled_at    text        not null,              -- YYYY-MM-DD, or YYYY-MM for the back catalogue
  deleted      boolean     not null default false,
  history      jsonb       not null default '[]'::jsonb,
  created_at   timestamptz not null default now()
);

create index if not exists pulls_owner_idx on public.pulls (owner);

alter table public.pulls enable row level security;

-- You trust each other, so anyone with the link can read and write.
-- Nothing is ever hard-deleted: removals set `deleted` and append to `history`,
-- so a group vote always has the full record to look at.
create policy "anyone can read"   on public.pulls for select using (true);
create policy "anyone can insert" on public.pulls for insert with check (true);
create policy "anyone can update" on public.pulls for update using (true) with check (true);

-- The project is created without "grant API access to new tables
-- automatically", so nothing in the public schema is reachable unless it is
-- named here. Only this table, and only the three operations the app makes:
-- removal is a soft flag, so no delete is granted.
grant usage on schema public to anon;
grant select, insert, update on public.pulls to anon;
