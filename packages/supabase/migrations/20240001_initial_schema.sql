-- Enable required extensions
create extension if not exists "uuid-ossp";

-- ============================================================
-- STUDIOS (tenant root)
-- ============================================================
create table studios (
  id          uuid primary key default uuid_generate_v4(),
  name        text not null,
  slug        text not null unique,
  owner_id    uuid not null references auth.users(id) on delete restrict,
  settings    jsonb not null default '{}',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ============================================================
-- PROFILES (extends auth.users)
-- ============================================================
create table profiles (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid not null unique references auth.users(id) on delete cascade,
  studio_id   uuid references studios(id) on delete set null,
  role        text not null check (role in ('owner', 'staff', 'customer')),
  full_name   text not null,
  phone       text,
  avatar_url  text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index profiles_studio_id_idx on profiles(studio_id);
create index profiles_user_id_idx on profiles(user_id);

-- ============================================================
-- DEPENDENTS (minors linked to a guardian profile)
-- ============================================================
create table dependents (
  id           uuid primary key default uuid_generate_v4(),
  studio_id    uuid not null references studios(id) on delete cascade,
  guardian_id  uuid not null references profiles(id) on delete cascade,
  full_name    text not null,
  dob          date,
  notes        text,
  created_at   timestamptz not null default now()
);

create index dependents_studio_id_idx on dependents(studio_id);
create index dependents_guardian_id_idx on dependents(guardian_id);

-- ============================================================
-- SERVICES (lesson types / class types)
-- ============================================================
create table services (
  id                uuid primary key default uuid_generate_v4(),
  studio_id         uuid not null references studios(id) on delete cascade,
  name              text not null,
  duration_minutes  int not null check (duration_minutes > 0),
  color             text,
  active            boolean not null default true,
  created_at        timestamptz not null default now()
);

create index services_studio_id_idx on services(studio_id);

-- ============================================================
-- AVAILABILITY BLOCKS (owner defines when they're available)
-- ============================================================
create table availability_blocks (
  id                    uuid primary key default uuid_generate_v4(),
  studio_id             uuid not null references studios(id) on delete cascade,
  staff_id              uuid references profiles(id) on delete set null,
  service_id            uuid references services(id) on delete set null,
  -- recurrence: null = one-off, otherwise iCal RRULE string
  recurrence_rule       text,
  start_date            date not null,
  end_date              date,
  start_time            time not null,
  end_time              time not null,
  slot_duration_minutes int not null,
  buffer_minutes        int not null default 0,
  max_capacity          int not null default 1,
  active                boolean not null default true,
  created_at            timestamptz not null default now()
);

create index availability_blocks_studio_id_idx on availability_blocks(studio_id);

-- ============================================================
-- SESSIONS (individual bookable time slots)
-- ============================================================
create table sessions (
  id             uuid primary key default uuid_generate_v4(),
  studio_id      uuid not null references studios(id) on delete cascade,
  service_id     uuid not null references services(id) on delete restrict,
  staff_id       uuid references profiles(id) on delete set null,
  block_id       uuid references availability_blocks(id) on delete set null,
  enrollment_id  uuid, -- populated after recurring_enrollments table created
  starts_at      timestamptz not null,
  ends_at        timestamptz not null,
  status         text not null default 'scheduled'
                 check (status in ('scheduled', 'completed', 'cancelled')),
  session_type   text not null default 'regular'
                 check (session_type in ('regular', 'makeup', 'open', 'event')),
  max_capacity   int not null default 1,
  booked_count   int not null default 0,
  notes          text,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create index sessions_studio_id_idx on sessions(studio_id);
create index sessions_starts_at_idx on sessions(starts_at);
create index sessions_staff_id_idx on sessions(staff_id);

-- ============================================================
-- RECURRING ENROLLMENTS (standing weekly appointments)
-- ============================================================
create table recurring_enrollments (
  id                uuid primary key default uuid_generate_v4(),
  studio_id         uuid not null references studios(id) on delete cascade,
  student_id        uuid references profiles(id) on delete set null,
  dependent_id      uuid references dependents(id) on delete set null,
  service_id        uuid not null references services(id) on delete restrict,
  staff_id          uuid references profiles(id) on delete set null,
  day_of_week       int not null check (day_of_week between 0 and 6), -- 0=Sun
  start_time        time not null,
  duration_minutes  int not null,
  start_date        date not null,
  end_date          date,
  status            text not null default 'active'
                    check (status in ('active', 'paused', 'cancelled')),
  created_at        timestamptz not null default now(),
  constraint enrollment_has_student check (
    student_id is not null or dependent_id is not null
  )
);

create index recurring_enrollments_studio_id_idx on recurring_enrollments(studio_id);

-- Wire sessions back to enrollments
alter table sessions
  add constraint sessions_enrollment_id_fk
  foreign key (enrollment_id) references recurring_enrollments(id) on delete set null;

-- ============================================================
-- BOOKINGS
-- ============================================================
create table bookings (
  id            uuid primary key default uuid_generate_v4(),
  studio_id     uuid not null references studios(id) on delete cascade,
  session_id    uuid not null references sessions(id) on delete cascade,
  customer_id   uuid not null references profiles(id) on delete cascade,
  dependent_id  uuid references dependents(id) on delete set null,
  status        text not null default 'confirmed'
                check (status in ('confirmed', 'cancelled', 'pending')),
  notes         text,
  booked_at     timestamptz not null default now(),
  cancelled_at  timestamptz,
  unique (session_id, customer_id, dependent_id)
);

create index bookings_studio_id_idx on bookings(studio_id);
create index bookings_session_id_idx on bookings(session_id);
create index bookings_customer_id_idx on bookings(customer_id);

-- Keep sessions.booked_count in sync
create or replace function update_session_booked_count()
returns trigger language plpgsql as $$
begin
  if TG_OP = 'INSERT' and NEW.status = 'confirmed' then
    update sessions set booked_count = booked_count + 1 where id = NEW.session_id;
  elsif TG_OP = 'UPDATE' then
    if OLD.status != 'confirmed' and NEW.status = 'confirmed' then
      update sessions set booked_count = booked_count + 1 where id = NEW.session_id;
    elsif OLD.status = 'confirmed' and NEW.status != 'confirmed' then
      update sessions set booked_count = booked_count - 1 where id = NEW.session_id;
    end if;
  elsif TG_OP = 'DELETE' and OLD.status = 'confirmed' then
    update sessions set booked_count = booked_count - 1 where id = OLD.session_id;
  end if;
  return coalesce(NEW, OLD);
end;
$$;

create trigger bookings_sync_count
after insert or update or delete on bookings
for each row execute function update_session_booked_count();

-- ============================================================
-- MAKEUP CREDITS
-- ============================================================
create table makeup_credits (
  id                 uuid primary key default uuid_generate_v4(),
  studio_id          uuid not null references studios(id) on delete cascade,
  student_id         uuid references profiles(id) on delete set null,
  dependent_id       uuid references dependents(id) on delete set null,
  reason             text,
  expires_at         timestamptz,
  redeemed_session_id uuid references sessions(id) on delete set null,
  created_at         timestamptz not null default now(),
  constraint credit_has_student check (
    student_id is not null or dependent_id is not null
  )
);

create index makeup_credits_studio_id_idx on makeup_credits(studio_id);

-- ============================================================
-- LESSON NOTES
-- ============================================================
create table lesson_notes (
  id                    uuid primary key default uuid_generate_v4(),
  studio_id             uuid not null references studios(id) on delete cascade,
  session_id            uuid not null references sessions(id) on delete cascade,
  student_id            uuid references profiles(id) on delete set null,
  dependent_id          uuid references dependents(id) on delete set null,
  author_id             uuid not null references profiles(id) on delete restrict,
  what_we_covered       text,
  practice_assignment   text,
  repertoire_updates    jsonb,  -- [{ piece, status: 'added'|'completed'|'removed' }]
  teacher_private_notes text,
  visible_to_parent     boolean not null default true,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);

create index lesson_notes_studio_id_idx on lesson_notes(studio_id);
create index lesson_notes_session_id_idx on lesson_notes(session_id);

-- ============================================================
-- CUSTOMER NOTES (general, not per-session)
-- ============================================================
create table customer_notes (
  id                uuid primary key default uuid_generate_v4(),
  studio_id         uuid not null references studios(id) on delete cascade,
  customer_id       uuid not null references profiles(id) on delete cascade,
  author_id         uuid not null references profiles(id) on delete restrict,
  body              text not null,
  visible_to_customer boolean not null default false,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

create index customer_notes_studio_id_idx on customer_notes(studio_id);
create index customer_notes_customer_id_idx on customer_notes(customer_id);

-- ============================================================
-- MESSAGES + RECIPIENTS
-- ============================================================
create table messages (
  id          uuid primary key default uuid_generate_v4(),
  studio_id   uuid not null references studios(id) on delete cascade,
  sender_id   uuid not null references profiles(id) on delete restrict,
  subject     text not null,
  body        text not null,
  sent_at     timestamptz not null default now()
);

create index messages_studio_id_idx on messages(studio_id);

create table message_recipients (
  id            uuid primary key default uuid_generate_v4(),
  message_id    uuid not null references messages(id) on delete cascade,
  recipient_id  uuid not null references profiles(id) on delete cascade,
  read_at       timestamptz,
  unique (message_id, recipient_id)
);

create index message_recipients_recipient_id_idx on message_recipients(recipient_id);

-- ============================================================
-- WAIVERS + SIGNATURES
-- ============================================================
create table waivers (
  id          uuid primary key default uuid_generate_v4(),
  studio_id   uuid not null references studios(id) on delete cascade,
  title       text not null,
  content     text not null,
  required    boolean not null default true,
  active      boolean not null default true,
  created_at  timestamptz not null default now()
);

create index waivers_studio_id_idx on waivers(studio_id);

create table waiver_signatures (
  id              uuid primary key default uuid_generate_v4(),
  waiver_id       uuid not null references waivers(id) on delete cascade,
  signer_id       uuid not null references profiles(id) on delete cascade,
  dependent_id    uuid references dependents(id) on delete set null,
  signed_at       timestamptz not null default now(),
  signature_data  text,  -- base64 drawn signature or checkbox timestamp
  unique (waiver_id, signer_id, dependent_id)
);

-- ============================================================
-- updated_at trigger helper
-- ============================================================
create or replace function set_updated_at()
returns trigger language plpgsql as $$
begin
  NEW.updated_at = now();
  return NEW;
end;
$$;

create trigger studios_updated_at before update on studios
  for each row execute function set_updated_at();
create trigger profiles_updated_at before update on profiles
  for each row execute function set_updated_at();
create trigger sessions_updated_at before update on sessions
  for each row execute function set_updated_at();
create trigger lesson_notes_updated_at before update on lesson_notes
  for each row execute function set_updated_at();
create trigger customer_notes_updated_at before update on customer_notes
  for each row execute function set_updated_at();
