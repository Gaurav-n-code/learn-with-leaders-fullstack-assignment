-- Needed for gen_random_uuid()
create extension if not exists pgcrypto;

-- Create profiles table
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text check (role in ('admin', 'mentor', 'student')) not null,
  name text,
  email text,
  created_at timestamp with time zone default now()
);

-- Create programs table
create table if not exists programs (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  start_date date,
  end_date date,
  created_by uuid references profiles(id),
  created_at timestamp with time zone default now()
);

-- Create program_mentors junction table
create table if not exists program_mentors (
  program_id uuid references programs(id) on delete cascade,
  mentor_id uuid references profiles(id) on delete cascade,
  primary key (program_id, mentor_id)
);

-- Create applications table
create table if not exists applications (
  id uuid primary key default gen_random_uuid(),
  program_id uuid references programs(id) on delete cascade,
  student_id uuid references profiles(id) on delete cascade,
  status text check (status in ('pending', 'approved', 'rejected')) default 'pending',
  created_at timestamp with time zone default now()
);

-- Create enrolments table
create table if not exists enrolments (
  id uuid primary key default gen_random_uuid(),
  program_id uuid references programs(id) on delete cascade,
  student_id uuid references profiles(id) on delete cascade,
  enrolled_at timestamp with time zone default now(),
  unique(program_id, student_id)
);

-- Create assessments table
create table if not exists assessments (
  id uuid primary key default gen_random_uuid(),
  enrolment_id uuid references enrolments(id) on delete cascade,
  score integer,
  feedback text,
  created_at timestamp with time zone default now()
);

-- Create indexes for better query performance
create index if not exists idx_applications_student_id on applications(student_id);
create index if not exists idx_applications_program_id on applications(program_id);
create index if not exists idx_enrolments_student_id on enrolments(student_id);
create index if not exists idx_enrolments_program_id on enrolments(program_id);
create index if not exists idx_program_mentors_mentor_id on program_mentors(mentor_id);

-- Auto-create profile row when a user signs up (even before they sign in)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, role, created_at)
  values (new.id, new.email, 'student', now())
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();
