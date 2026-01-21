import { supabase, supabaseAnonKey, supabaseUrl } from './supabase';
import type {
  Program,
  Application,
  Enrolment,
  Profile,
  ApplicationWithStudent,
  EnrolmentWithStudent,
  ProgramMentorWithMentor,
} from '../types';

export const fetchPrograms = async (): Promise<Program[]> => {
  const { data, error } = await supabase
    .from('programs')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
};

export const fetchProgram = async (id: string): Promise<Program | null> => {
  const { data, error } = await supabase
    .from('programs')
    .select('*')
    .eq('id', id)
    .single();

  if (error) throw error;
  return data;
};

export const fetchUserProfile = async (userId: string): Promise<Profile | null> => {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();

  if (error) throw error;
  return data || null;
};

export const fetchApplication = async (
  programId: string,
  studentId: string
): Promise<Application | null> => {
  const { data, error } = await supabase
    .from('applications')
    .select('*')
    .eq('program_id', programId)
    .eq('student_id', studentId)
    .maybeSingle();

  if (error) throw error;
  return data || null;
};

export const fetchEnrolment = async (
  programId: string,
  studentId: string
): Promise<Enrolment | null> => {
  const { data, error } = await supabase
    .from('enrolments')
    .select('*')
    .eq('program_id', programId)
    .eq('student_id', studentId)
    .maybeSingle();

  if (error) throw error;
  return data || null;
};

export const createApplication = async (
  programId: string,
  studentId: string
): Promise<Application> => {
  const { data, error } = await supabase
    .from('applications')
    .insert({
      program_id: programId,
      student_id: studentId,
      status: 'pending',
    })
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const approveApplication = async (applicationId: string): Promise<void> => {
  const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
  if (sessionError) throw sessionError;
  const accessToken = sessionData.session?.access_token;
  if (!accessToken) throw new Error('Not authenticated');

  const res = await fetch(`${supabaseUrl}/functions/v1/approve-application`, {
    method: 'POST',
    headers: {
      apikey: supabaseAnonKey,
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ applicationId }),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(text || `Approve failed (${res.status})`);
  }
};

export const fetchProgramApplications = async (
  programId: string
): Promise<ApplicationWithStudent[]> => {
  const { data, error } = await supabase
    .from('applications')
    .select('*, student:profiles!applications_student_id_fkey(id,email,name)')
    .eq('program_id', programId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return (data || []) as ApplicationWithStudent[];
};

export const fetchProgramEnrolments = async (
  programId: string
): Promise<EnrolmentWithStudent[]> => {
  const { data, error } = await supabase
    .from('enrolments')
    .select('*, student:profiles!enrolments_student_id_fkey(id,email,name)')
    .eq('program_id', programId)
    .order('enrolled_at', { ascending: false });

  if (error) throw error;
  return (data || []) as EnrolmentWithStudent[];
};

export const createProgram = async (
  title: string,
  description?: string,
  startDate?: string,
  endDate?: string
): Promise<Program> => {
  const { data, error } = await supabase
    .from('programs')
    .insert({
      title,
      description: description || null,
      start_date: startDate || null,
      end_date: endDate || null,
    })
    .select()
    .single();

  if (error) throw error;
  return data as Program;
};

export const fetchMentorPrograms = async (mentorId: string): Promise<Program[]> => {
  const { data, error } = await supabase
    .from('program_mentors')
    .select('program:programs(*)')
    .eq('mentor_id', mentorId);

  if (error) throw error;
  return (data || [])
    .map((row: any) => row.program)
    .filter(Boolean) as Program[];
};

export const fetchMentors = async (): Promise<Pick<Profile, 'id' | 'email' | 'name'>[]> => {
  const { data, error } = await supabase
    .from('profiles')
    .select('id,email,name')
    .eq('role', 'mentor')
    .order('email', { ascending: true });

  if (error) throw error;
  return (data || []) as Pick<Profile, 'id' | 'email' | 'name'>[];
};

export const fetchProgramMentors = async (
  programId: string
): Promise<ProgramMentorWithMentor[]> => {
  const { data, error } = await supabase
    .from('program_mentors')
    .select('program_id, mentor_id, mentor:profiles!program_mentors_mentor_id_fkey(id,email,name)')
    .eq('program_id', programId);

  if (error) throw error;
  const normalized = (data || []).map((row: any) => ({
    ...row,
    mentor: Array.isArray(row.mentor) ? row.mentor[0] : row.mentor,
  }));
  return normalized as unknown as ProgramMentorWithMentor[];
};

export const assignMentorToProgram = async (
  programId: string,
  mentorId: string
): Promise<void> => {
  const { error } = await supabase.from('program_mentors').insert({
    program_id: programId,
    mentor_id: mentorId,
  });
  if (error) throw error;
};
