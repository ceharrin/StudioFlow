-- ============================================================
-- Row Level Security Policies
-- ============================================================
-- Pattern:
--   1. Enable RLS on every table
--   2. Studio isolation: users only see rows in their studio
--   3. Role-based access: owners see all; customers see only their own

-- Helper: get the studio_id for the currently authenticated user
create or replace function auth_studio_id()
returns uuid language sql security definer stable as $$
  select studio_id from profiles where user_id = auth.uid() limit 1;
$$;

-- Helper: get the role for the currently authenticated user
create or replace function auth_role()
returns text language sql security definer stable as $$
  select role from profiles where user_id = auth.uid() limit 1;
$$;

-- Helper: get the profile id for the currently authenticated user
create or replace function auth_profile_id()
returns uuid language sql security definer stable as $$
  select id from profiles where user_id = auth.uid() limit 1;
$$;

-- ============================================================
-- STUDIOS
-- ============================================================
alter table studios enable row level security;

create policy "owners can manage their studio"
  on studios for all
  using (owner_id = auth.uid());

create policy "members can view their studio"
  on studios for select
  using (id = auth_studio_id());

-- ============================================================
-- PROFILES
-- ============================================================
alter table profiles enable row level security;

create policy "users can view profiles in their studio"
  on profiles for select
  using (studio_id = auth_studio_id());

create policy "users can update their own profile"
  on profiles for update
  using (user_id = auth.uid());

create policy "owners can manage profiles in their studio"
  on profiles for all
  using (auth_role() = 'owner' and studio_id = auth_studio_id());

-- Allow insert during onboarding (profile doesn't exist yet)
create policy "users can insert their own profile"
  on profiles for insert
  with check (user_id = auth.uid());

-- ============================================================
-- DEPENDENTS
-- ============================================================
alter table dependents enable row level security;

create policy "owners can manage dependents in their studio"
  on dependents for all
  using (auth_role() = 'owner' and studio_id = auth_studio_id());

create policy "guardians can manage their own dependents"
  on dependents for all
  using (guardian_id = auth_profile_id() and studio_id = auth_studio_id());

-- ============================================================
-- SERVICES
-- ============================================================
alter table services enable row level security;

create policy "studio members can view services"
  on services for select
  using (studio_id = auth_studio_id());

create policy "owners can manage services"
  on services for all
  using (auth_role() = 'owner' and studio_id = auth_studio_id());

-- ============================================================
-- AVAILABILITY BLOCKS
-- ============================================================
alter table availability_blocks enable row level security;

create policy "studio members can view availability"
  on availability_blocks for select
  using (studio_id = auth_studio_id());

create policy "owners can manage availability"
  on availability_blocks for all
  using (auth_role() = 'owner' and studio_id = auth_studio_id());

-- ============================================================
-- SESSIONS
-- ============================================================
alter table sessions enable row level security;

create policy "studio members can view sessions"
  on sessions for select
  using (studio_id = auth_studio_id());

create policy "owners can manage sessions"
  on sessions for all
  using (auth_role() = 'owner' and studio_id = auth_studio_id());

-- ============================================================
-- RECURRING ENROLLMENTS
-- ============================================================
alter table recurring_enrollments enable row level security;

create policy "owners can manage enrollments"
  on recurring_enrollments for all
  using (auth_role() = 'owner' and studio_id = auth_studio_id());

create policy "customers can view their own enrollments"
  on recurring_enrollments for select
  using (
    studio_id = auth_studio_id()
    and (
      student_id = auth_profile_id()
      or dependent_id in (
        select id from dependents where guardian_id = auth_profile_id()
      )
    )
  );

-- ============================================================
-- BOOKINGS
-- ============================================================
alter table bookings enable row level security;

create policy "owners can manage all bookings in their studio"
  on bookings for all
  using (auth_role() = 'owner' and studio_id = auth_studio_id());

create policy "customers can view and cancel their own bookings"
  on bookings for select
  using (customer_id = auth_profile_id() and studio_id = auth_studio_id());

create policy "customers can create bookings"
  on bookings for insert
  with check (
    customer_id = auth_profile_id()
    and studio_id = auth_studio_id()
  );

create policy "customers can update their own bookings"
  on bookings for update
  using (customer_id = auth_profile_id() and studio_id = auth_studio_id());

-- ============================================================
-- MAKEUP CREDITS
-- ============================================================
alter table makeup_credits enable row level security;

create policy "owners can manage makeup credits"
  on makeup_credits for all
  using (auth_role() = 'owner' and studio_id = auth_studio_id());

create policy "customers can view their own credits"
  on makeup_credits for select
  using (
    studio_id = auth_studio_id()
    and (
      student_id = auth_profile_id()
      or dependent_id in (
        select id from dependents where guardian_id = auth_profile_id()
      )
    )
  );

-- ============================================================
-- LESSON NOTES
-- ============================================================
alter table lesson_notes enable row level security;

create policy "owners can manage all lesson notes"
  on lesson_notes for all
  using (auth_role() = 'owner' and studio_id = auth_studio_id());

create policy "customers can view visible lesson notes"
  on lesson_notes for select
  using (
    studio_id = auth_studio_id()
    and visible_to_parent = true
    and (
      student_id = auth_profile_id()
      or dependent_id in (
        select id from dependents where guardian_id = auth_profile_id()
      )
    )
  );

-- ============================================================
-- CUSTOMER NOTES
-- ============================================================
alter table customer_notes enable row level security;

create policy "owners can manage customer notes"
  on customer_notes for all
  using (auth_role() = 'owner' and studio_id = auth_studio_id());

create policy "customers can view notes marked visible"
  on customer_notes for select
  using (
    customer_id = auth_profile_id()
    and studio_id = auth_studio_id()
    and visible_to_customer = true
  );

-- ============================================================
-- MESSAGES + RECIPIENTS
-- ============================================================
alter table messages enable row level security;

create policy "owners can manage messages"
  on messages for all
  using (auth_role() = 'owner' and studio_id = auth_studio_id());

create policy "recipients can view their messages"
  on messages for select
  using (
    studio_id = auth_studio_id()
    and id in (
      select message_id from message_recipients
      where recipient_id = auth_profile_id()
    )
  );

alter table message_recipients enable row level security;

create policy "owners can manage recipients"
  on message_recipients for all
  using (
    auth_role() = 'owner'
    and (select studio_id from messages where id = message_id) = auth_studio_id()
  );

create policy "recipients can view their own entries"
  on message_recipients for select
  using (recipient_id = auth_profile_id());

create policy "recipients can mark messages read"
  on message_recipients for update
  using (recipient_id = auth_profile_id());

-- ============================================================
-- WAIVERS + SIGNATURES
-- ============================================================
alter table waivers enable row level security;

create policy "studio members can view active waivers"
  on waivers for select
  using (studio_id = auth_studio_id() and active = true);

create policy "owners can manage waivers"
  on waivers for all
  using (auth_role() = 'owner' and studio_id = auth_studio_id());

alter table waiver_signatures enable row level security;

create policy "owners can view all signatures in their studio"
  on waiver_signatures for select
  using (
    auth_role() = 'owner'
    and (select studio_id from waivers where id = waiver_id) = auth_studio_id()
  );

create policy "customers can manage their own signatures"
  on waiver_signatures for all
  using (signer_id = auth_profile_id());
