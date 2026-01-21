# Learn with Leaders – Full-Stack Assignment

## Overview
This project demonstrates how I would migrate a fast-built no-code EdTech product into a clean, scalable system using React, Supabase, and modern frontend patterns.

The focus is on:
- Clear data modeling
- Backend-enforced security (RLS + Edge Function workflow)
- Clean data flow in the frontend (TanStack Query)
- Production-minded trade-offs over excessive polish

## Tech Stack

### Frontend
- React 18 + TypeScript
- Tailwind CSS v3
- TanStack Query
- Supabase Auth
- React Router

### Backend
- Supabase (Postgres + Auth + RLS)
- Supabase Edge Functions

## Submission checklist (what to review)
- **Repo**: this GitHub repository
- **Supabase schema**: `supabase/migrations/001_initial_schema.sql`
- **RLS policies**: `supabase/migrations/002_rls_policies.sql`
- **Edge Function**: `supabase/functions/approve-application/index.ts`

## Setup

### Prerequisites
- Node.js 18+
- Supabase account
- npm or yarn

### Frontend Setup
```bash
cd frontend
npm install
cp .env.example .env
# Add the Supabase URL and anon key to .env
npm run dev
```

### Supabase Setup

#### 1. Created Supabase Project
1. Go to [supabase.com](https://supabase.com) and created a new project
2. Note my project URL and anon key

#### 2. Run Database Migrations
1. Go to Supabase Dashboard → SQL Editor
2. Copy and paste the contents of `supabase/migrations/001_initial_schema.sql`
3. Run the SQL
4. Copy and paste the contents of `supabase/migrations/002_rls_policies.sql`
5. Run the SQL

#### 3. Deploy Edge Function
1. Go to Supabase Dashboard → Edge Functions
2. Create a new function named `approve-application`
3. Copy the contents of `supabase/functions/approve-application/index.ts`
4. Deploy the function
5. - SUPABASE_URL
   - SUPABASE_ANON_KEY (used to initialize the client; admin access is verified via JWT + RLS)


> Note: the function runs using the caller’s JWT (forwarded via the `Authorization` header),
> so RLS stays enforced and admin access is verified via the database.

## Project Structure

```
learn-with-leaders-fullstack/
├── frontend/                 # React application
│   ├── src/
│   │   ├── components/       # Reusable UI components
│   │   ├── pages/           # Page components
│   │   ├── lib/             # Supabase client & API helpers
│   │   ├── hooks/           # Custom React hooks
│   │   └── types/           # TypeScript types
│   └── package.json
├── supabase/
│   ├── migrations/          # SQL migration files
│   │   ├── 001_initial_schema.sql
│   │   └── 002_rls_policies.sql
│   └── functions/           # Edge Functions
│       └── approve-application/
│           └── index.ts
└── README.md
```

## Architecture doc
Preliminary questions + the Part 1 (architecture & migration thinking) write-up are provided separately (Google Doc). This README focuses on setup and how to review the implementation.

## Supabase Implementation

### Overview
This section outlines the Supabase schema, core relationships, Row Level Security (RLS) policies, and a sample Edge Function. The goal is to enforce access control at the database level and keep critical workflows on the backend.

### Core Tables & Relationships
All tables are defined with proper foreign keys, constraints, and indexes for performance. See `supabase/migrations/001_initial_schema.sql` for the complete schema.

### Row Level Security (RLS)
RLS is enabled on all domain tables to ensure access control is enforced at the database level. See `supabase/migrations/002_rls_policies.sql` for all policies.

**Key Policies:**
- Students can view and create only their own applications
- Mentors can view assigned programs and related data
- Admins have full access to all operations

### Edge Function: Application Approval Workflow
The `approve-application` Edge Function allows an admin to approve a student's application and automatically create an enrolment. It:
- Verifies the user is an admin
- Updates application status to approved
- Creates a corresponding enrolment

See `supabase/functions/approve-application/index.ts` for the implementation.

**Why Edge Functions:**
- Keeps business logic off the client
- Prevents bypassing RLS rules
- Centralizes workflows like approvals and state transitions

## Part 3: Frontend (React)

### Overview
The frontend is a minimal React application built with React 18, TypeScript, Tailwind CSS, and Supabase. It focuses on clean component structure, role-aware UI, and correct data flow using TanStack Query for server state management.

### Key Features
- **Program List**: Role-aware display with appropriate CTAs (Apply/View/Manage)
- **Program Detail**: Shows application/enrolment status, allows students to apply
- **Authentication**: Sign up/sign in with automatic profile creation
- **Data Fetching**: All server state managed via TanStack Query
- **Loading & Error States**: Proper handling throughout

### Frontend Principles
- Thin frontend, strong backend rules
- Role-aware UI, not role-enforced UI
- Server state handled via TanStack Query
- Minimal but production-minded structure

## Quick test plan
- **Student**
  - Sign in → open a program → click **Apply** → see **Pending**
- **Admin**
  - Open the same program → view applications → click **Approve**
  - Confirm an enrolment is created and the student sees **Enrolled** after refresh
- **Mentor**
  - If assigned to the program, open it and confirm enrolled students are visible

## Trade-offs & Decisions
- **Prioritized correctness and clarity over UI polish** - Focused on demonstrating understanding of data flow and security
- **Kept frontend minimal** - Avoided overengineering to show clean separation of concerns
- **Avoided complex state machines** - Used TanStack Query for server state, React state for UI
- **Relied on Supabase's built-in features** - Auth, RLS, and Edge Functions rather than custom solutions
- **No CLI usage** - Schema managed via SQL Editor for simplicity in this assignment context

## What I'd Improve With More Time
- Optimistic updates for better UX
- Audit logging for application/enrolment changes
- Background jobs for notifications
- Comprehensive error boundaries
- Unit tests for critical business logic
- E2E tests for user flows
- Type-safe database queries with generated types
- Better loading states and skeleton screens
- Form validation and error handling
