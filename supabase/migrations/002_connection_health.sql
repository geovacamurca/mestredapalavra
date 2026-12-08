-- Connection diagnostic endpoint. Apply after 001_initial_schema.sql.
-- This function reveals only whether the database route and expected profile
-- table are available; it exposes no user data and performs no writes.
create or replace function public.connection_health()
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select jsonb_build_object(
    'database', 'ok',
    'profiles_table', to_regclass('public.profiles') is not null
  );
$$;

revoke all on function public.connection_health() from public;
grant execute on function public.connection_health() to anon, authenticated;
