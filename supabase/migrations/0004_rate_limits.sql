-- Shared request counters. The site runs on many short-lived servers, so a
-- counter kept in one server's memory can be bypassed; this one cannot.
-- Additive and safe to run more than once.

create table if not exists public.rate_limits (
  key      text primary key, -- hashed, never a raw IP address
  hits     integer not null,
  reset_at timestamptz not null
);
create index if not exists rate_limits_reset_idx on public.rate_limits (reset_at);
alter table public.rate_limits enable row level security;

-- Counts one request and says whether it is within the limit. A single
-- statement, so parallel requests cannot slip past each other.
create or replace function public.rate_limit_hit(p_key text, p_max integer, p_window_ms integer)
returns boolean
language plpgsql
set search_path = ''
as $$
declare
  v_hits integer;
begin
  insert into public.rate_limits as r (key, hits, reset_at)
  values (p_key, 1, now() + make_interval(secs => p_window_ms / 1000.0))
  on conflict (key) do update set
    hits     = case when r.reset_at <= now() then 1 else r.hits + 1 end,
    reset_at = case when r.reset_at <= now() then excluded.reset_at else r.reset_at end
  returning hits into v_hits;

  -- Now and then, clear out counters that have run out.
  if random() < 0.01 then
    delete from public.rate_limits where reset_at < now() - interval '1 hour';
  end if;

  return v_hits <= p_max;
end;
$$;

revoke all on function public.rate_limit_hit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.rate_limit_hit(text, integer, integer) to service_role;

notify pgrst, 'reload schema';
