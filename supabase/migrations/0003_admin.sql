-- Admin panel v2: code labels, team accounts, site settings.
-- Additive and safe to run more than once. No existing row is changed.

-- Where a batch of codes was handed out ("Discord event", "X giveaway"), and by whom.
alter table public.access_codes add column if not exists label text;
alter table public.access_codes add column if not exists created_by text;

-- Personal admin sign-ins. The shared ADMIN_PASSWORD_HASH password stays as the
-- owner's way in. Raising session_version signs every session of that person out.
create table if not exists public.admin_users (
  id              uuid primary key default gen_random_uuid(),
  username        text not null unique check (username ~ '^[a-z0-9_-]{3,32}$'),
  password_hash   text not null,
  role            text not null default 'REVIEWER' check (role in ('OWNER', 'REVIEWER')),
  active          boolean not null default true,
  session_version integer not null default 1,
  last_login_at   timestamptz,
  created_at      timestamptz not null default now()
);

-- One row per settings group; the site reads key = 'mint'.
create table if not exists public.site_settings (
  key        text primary key,
  value      jsonb not null,
  updated_by text,
  updated_at timestamptz not null default now()
);

create index if not exists audit_events_created_idx on public.audit_events (created_at desc);

-- Same rule as every other table: RLS on, no policies, service role only.
alter table public.admin_users   enable row level security;
alter table public.site_settings enable row level security;

-- Let the API see the new columns and tables at once.
notify pgrst, 'reload schema';
