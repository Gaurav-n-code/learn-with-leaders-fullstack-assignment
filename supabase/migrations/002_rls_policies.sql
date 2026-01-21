-- Enable Row Level Security on all tables
alter table profiles enable row level security;
alter table programs enable row level security;
alter table program_mentors enable row level security;
alter table applications enable row level security;
alter table enrolments enable row level security;
alter table assessments enable row level security;

-- Helper to avoid RLS recursion when checking roles inside policies.
-- Uses SECURITY DEFINER so it can read profiles without triggering RLS recursion.
create or replace function public.is_admin(uid uuid)
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = uid
      and p.role = 'admin'
  );
$$;

-- Profiles: Users can view their own profile
create policy "Users can view own profile"
on profiles
for select
using (id = auth.uid());

-- Profiles: Admins can view all profiles (needed for admin application review)
drop policy if exists "Admins can view all profiles" on profiles;
create policy "Admins can view all profiles"
on profiles
for select
using (
  public.is_admin(auth.uid())
);

-- Profiles: Mentors can view enrolled students in assigned programs
drop policy if exists "Mentors can view enrolled student profiles" on profiles;
create policy "Mentors can view enrolled student profiles"
on profiles
for select
using (
  exists (
    select 1
    from enrolments
    join program_mentors on program_mentors.program_id = enrolments.program_id
    where program_mentors.mentor_id = auth.uid()
      and enrolments.student_id = profiles.id
  )
);

-- Profiles: Users can update their own profile
create policy "Users can update own profile"
on profiles
for update
using (id = auth.uid());

-- Profiles: Users can insert their own profile (needed for signup flow)
create policy "Users can insert own profile"
on profiles
for insert
with check (id = auth.uid());

-- Programs: Everyone can view programs
create policy "Anyone can view programs"
on programs
for select
using (true);

-- Programs: Admins can manage programs
create policy "Admins can manage programs"
on programs
for all
using (
  public.is_admin(auth.uid())
);

-- Program Mentors: Mentors can view their assignments
create policy "Mentors can view own assignments"
on program_mentors
for select
using (mentor_id = auth.uid());

-- Program Mentors: Admins can manage assignments
create policy "Admins can manage program mentors"
on program_mentors
for all
using (
  public.is_admin(auth.uid())
);

-- Applications: Students can view and create their own applications
create policy "Students can view own applications"
on applications
for select
using (student_id = auth.uid());

create policy "Students can create applications"
on applications
for insert
with check (student_id = auth.uid());

-- Applications: Mentors can view applications for assigned programs
create policy "Mentors can view applications for assigned programs"
on applications
for select
using (
  exists (
    select 1 from program_mentors
    where mentor_id = auth.uid()
    and program_id = applications.program_id
  )
);

-- Applications: Admins have full access
create policy "Admins have full access to applications"
on applications
for all
using (
  public.is_admin(auth.uid())
);

-- Enrolments: Students can view own enrolments
create policy "Students can view own enrolments"
on enrolments
for select
using (student_id = auth.uid());

-- Enrolments: Mentors can view enrolments for assigned programs
create policy "Mentors can view enrolments for assigned programs"
on enrolments
for select
using (
  exists (
    select 1 from program_mentors
    where mentor_id = auth.uid()
    and program_id = enrolments.program_id
  )
);

-- Enrolments: Admins have full access
create policy "Admins have full access to enrolments"
on enrolments
for all
using (
  public.is_admin(auth.uid())
);

-- Assessments: Students can view own assessments
create policy "Students can view own assessments"
on assessments
for select
using (
  exists (
    select 1 from enrolments
    where enrolments.id = assessments.enrolment_id
    and enrolments.student_id = auth.uid()
  )
);

-- Assessments: Mentors can view assessments for assigned programs
create policy "Mentors can view assessments for assigned programs"
on assessments
for select
using (
  exists (
    select 1 from enrolments
    join program_mentors on program_mentors.program_id = enrolments.program_id
    where enrolments.id = assessments.enrolment_id
    and program_mentors.mentor_id = auth.uid()
  )
);

-- Assessments: Mentors can create/update assessments for assigned programs
drop policy if exists "Mentors can create assessments for assigned programs" on assessments;
create policy "Mentors can create assessments for assigned programs"
on assessments
for insert
with check (
  exists (
    select 1
    from enrolments
    join program_mentors on program_mentors.program_id = enrolments.program_id
    where enrolments.id = assessments.enrolment_id
      and program_mentors.mentor_id = auth.uid()
  )
);

drop policy if exists "Mentors can update assessments for assigned programs" on assessments;
create policy "Mentors can update assessments for assigned programs"
on assessments
for update
using (
  exists (
    select 1
    from enrolments
    join program_mentors on program_mentors.program_id = enrolments.program_id
    where enrolments.id = assessments.enrolment_id
      and program_mentors.mentor_id = auth.uid()
  )
)
with check (
  exists (
    select 1
    from enrolments
    join program_mentors on program_mentors.program_id = enrolments.program_id
    where enrolments.id = assessments.enrolment_id
      and program_mentors.mentor_id = auth.uid()
  )
);

-- Assessments: Admins have full access
create policy "Admins have full access to assessments"
on assessments
for all
using (
  public.is_admin(auth.uid())
);
