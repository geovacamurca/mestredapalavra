-- Create in Supabase SQL Editor. This initial schema deliberately contains only
-- user-owned profile data; feature tables are added alongside their modules.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can read their own profile"
  on public.profiles for select
  to authenticated
  using (auth.uid() = id);

create policy "Users can create their own profile"
  on public.profiles for insert
  to authenticated
  with check (auth.uid() = id);

create policy "Users can update their own profile"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

grant select, insert, update on public.profiles to authenticated;

-- Privileges are maintained outside user-editable profile data. Do not grant
-- authenticated users write access to roles; assign elevated roles server-side.
create table if not exists public.user_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'user' check (role in ('user', 'teacher', 'preacher', 'evangelist', 'moderator', 'admin')),
  created_at timestamptz not null default now()
);

alter table public.user_roles enable row level security;
-- No client policies/grants on user_roles. Administrative assignment is a later
-- server-only operation using a protected service role key.
