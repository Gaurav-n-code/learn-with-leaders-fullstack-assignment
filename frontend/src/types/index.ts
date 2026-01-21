export type UserRole = 'admin' | 'mentor' | 'student';

export interface Profile {
  id: string;
  role: UserRole;
  name: string | null;
  email: string | null;
  created_at: string;
}

export interface Program {
  id: string;
  title: string;
  description: string | null;
  start_date: string | null;
  end_date: string | null;
  created_by: string | null;
  created_at: string;
}

export interface Application {
  id: string;
  program_id: string;
  student_id: string;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
}

export interface Enrolment {
  id: string;
  program_id: string;
  student_id: string;
  enrolled_at: string;
}

export interface ApplicationWithStudent extends Application {
  student?: Pick<Profile, 'id' | 'email' | 'name'> | null;
}

export interface EnrolmentWithStudent extends Enrolment {
  student?: Pick<Profile, 'id' | 'email' | 'name'> | null;
}

export interface ProgramMentorWithMentor {
  program_id: string;
  mentor_id: string;
  mentor?: Pick<Profile, 'id' | 'email' | 'name'> | null;
}
