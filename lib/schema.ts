export const SCHEMA = `
create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null unique,
  phone text not null default '',
  password_hash text not null,
  role text not null default 'klien' check (role in ('klien','psikolog','admin')),
  consent_version text,
  consent_at timestamptz,
  created_at timestamptz not null default now()
);
create table if not exists sessions (
  token_hash text primary key,
  user_id uuid not null references users(id) on delete cascade,
  expires_at timestamptz not null
);
create table if not exists login_attempts (
  key text not null,
  at timestamptz not null default now()
);
create index if not exists login_attempts_key on login_attempts(key, at);
create table if not exists psychologists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references users(id) on delete cascade,
  slug text not null unique,
  license text not null default '',
  education text[] not null default '{}',
  experience_years int not null default 0,
  bio text not null default '',
  approach text not null default '',
  expertise text[] not null default '{}',
  services text[] not null default '{}',
  modes text[] not null default '{online}',
  address text not null default '',
  price int not null default 0 check (price >= 0),
  is_sample boolean not null default false,
  active boolean not null default true
);
create table if not exists availability (
  psychologist_id uuid not null references psychologists(id) on delete cascade,
  weekday int not null check (weekday between 0 and 6),
  hour int not null check (hour between 0 and 23),
  primary key (psychologist_id, weekday, hour)
);
create table if not exists bookings (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references users(id),
  psychologist_id uuid not null references psychologists(id),
  service text not null,
  mode text not null check (mode in ('online','offline')),
  starts_at timestamptz not null,
  complaint text not null,
  price int not null,
  status text not null check (status in ('menunggu','terkonfirmasi','selesai','dibatalkan','kedaluwarsa')),
  hold_until timestamptz,
  created_at timestamptz not null default now()
);
-- Satu slot hanya bisa dipegang satu booking aktif, walau dua orang memesan bersamaan.
create unique index if not exists bookings_one_per_slot on bookings(psychologist_id, starts_at)
  where status in ('menunggu','terkonfirmasi','selesai');
create index if not exists bookings_client on bookings(client_id, starts_at);
create table if not exists payments (
  booking_id uuid primary key references bookings(id) on delete cascade,
  amount int not null,
  method text not null,
  status text not null check (status in ('lunas','perlu_refund','refund')),
  reference text not null,
  simulated boolean not null,
  paid_at timestamptz not null default now()
);
create table if not exists messages (
  id bigserial primary key,
  booking_id uuid not null references bookings(id) on delete cascade,
  sender_id uuid not null references users(id),
  body text not null,
  created_at timestamptz not null default now()
);
create index if not exists messages_booking on messages(booking_id, id);
create table if not exists signals (
  id bigserial primary key,
  booking_id uuid not null references bookings(id) on delete cascade,
  sender_id uuid not null references users(id),
  payload text not null,
  created_at timestamptz not null default now()
);
create index if not exists signals_booking on signals(booking_id, id);
create table if not exists session_notes (
  booking_id uuid primary key references bookings(id) on delete cascade,
  private_notes text not null default '',
  summary text not null default '',
  recommendation text not null default '',
  follow_up date,
  shared boolean not null default false,
  updated_at timestamptz not null default now()
);
create table if not exists evaluations (
  booking_id uuid primary key references bookings(id) on delete cascade,
  rating int not null check (rating between 1 and 5),
  comment text not null default '',
  created_at timestamptz not null default now()
);
`;
