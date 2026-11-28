create table if not exists profiles (
  id text primary key,
  email text not null default '',
  display_name text not null default '',
  plan text not null default 'free',
  credits integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists charts (
  id text primary key,
  owner_id text not null references profiles(id),
  name text not null,
  birth_date date not null,
  birth_time text not null,
  birth_place text not null,
  latitude double precision not null,
  longitude double precision not null,
  timezone_offset double precision not null default 0,
  chart_json jsonb not null,
  created_at timestamptz not null default now()
);

create index if not exists charts_owner_idx on charts(owner_id);

create table if not exists readings (
  id text primary key,
  owner_id text not null references profiles(id),
  chart_id text not null references charts(id),
  tier text not null,
  title text not null,
  content_json jsonb not null,
  created_at timestamptz not null default now()
);

create index if not exists readings_owner_idx on readings(owner_id);

create table if not exists purchases (
  id text primary key,
  owner_id text not null references profiles(id),
  product_id text not null,
  amount_cents integer not null,
  currency text not null default 'usd',
  status text not null,
  stripe_session_id text,
  created_at timestamptz not null default now()
);

create index if not exists purchases_owner_idx on purchases(owner_id);
