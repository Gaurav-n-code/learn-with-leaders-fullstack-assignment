import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  fetchProgram,
  fetchApplication,
  fetchEnrolment,
  createApplication,
  approveApplication,
  fetchProgramApplications,
  fetchProgramEnrolments,
  fetchMentors,
  fetchProgramMentors,
  assignMentorToProgram,
} from '../lib/api';
import { useUser } from '../hooks/useUser';
import { LoadingState } from '../components/LoadingState';
import { Footer } from '../components/Footer';
import { supabase } from '../lib/supabase';
import { useState } from 'react';

export const ProgramDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, role, profile } = useUser();
  const queryClient = useQueryClient();
  const [selectedMentorId, setSelectedMentorId] = useState<string>('');

  const { data: program, isLoading: programLoading, error: programError } = useQuery({
    queryKey: ['program', id],
    queryFn: () => fetchProgram(id!),
    enabled: !!id,
  });

  const { data: application, isLoading: appLoading } = useQuery({
    queryKey: ['application', id, user?.id],
    queryFn: () => (user?.id && id ? fetchApplication(id, user.id) : Promise.resolve(null)),
    enabled: !!user && !!id && role === 'student',
  });

  const { data: enrolment, isLoading: enrolLoading } = useQuery({
    queryKey: ['enrolment', id, user?.id],
    queryFn: () => (user?.id && id ? fetchEnrolment(id, user.id) : Promise.resolve(null)),
    enabled: !!user && !!id && role === 'student',
  });

  const { data: programApplications, isLoading: appsLoading } = useQuery({
    queryKey: ['program-applications', id],
    queryFn: () => fetchProgramApplications(id!),
    enabled: !!id && role === 'admin',
  });

  const { data: mentors } = useQuery({
    queryKey: ['mentors'],
    queryFn: fetchMentors,
    enabled: role === 'admin',
  });

  const { data: programMentors } = useQuery({
    queryKey: ['program-mentors', id],
    queryFn: () => fetchProgramMentors(id!),
    enabled: !!id && role === 'admin',
  });

  const { data: programEnrolments, isLoading: programEnrolLoading } = useQuery({
    queryKey: ['program-enrolments', id],
    queryFn: () => fetchProgramEnrolments(id!),
    enabled: !!id && role === 'mentor',
  });

  const createApplicationMutation = useMutation({
    mutationFn: () => (user?.id && id ? createApplication(id, user.id) : Promise.reject()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['application', id, user?.id] });
      queryClient.invalidateQueries({ queryKey: ['applications', user?.id] });
    },
  });

  const approveMutation = useMutation({
    mutationFn: (applicationId: string) => approveApplication(applicationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['program-applications', id] });
      queryClient.invalidateQueries({ queryKey: ['program-enrolments', id] });
    },
  });

  const assignMentorMutation = useMutation({
    mutationFn: () => assignMentorToProgram(id!, selectedMentorId),
    onSuccess: () => {
      setSelectedMentorId('');
      queryClient.invalidateQueries({ queryKey: ['program-mentors', id] });
    },
  });

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate('/');
  };

  if (programLoading || appLoading || enrolLoading || appsLoading || programEnrolLoading)
    return <LoadingState />;

  if (programError || !program) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">Error loading program</p>
          <button
            onClick={() => navigate('/')}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Back to Programs
          </button>
        </div>
      </div>
    );
  }

  const canApply = role === 'student' && !application && !enrolment;
  const isPending = application?.status === 'pending';
  const isApproved = application?.status === 'approved';
  const isEnrolled = !!enrolment;

  const totalDays =
    program.start_date && program.end_date
      ? Math.max(
          1,
          Math.ceil(
            (new Date(program.end_date).getTime() -
              new Date(program.start_date).getTime()) /
              (1000 * 60 * 60 * 24)
          ) + 1
        )
      : null;

  const approvingApplicationId =
    approveMutation.isPending ? (approveMutation.variables as string | undefined) : undefined;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col">
      <nav className="bg-white dark:bg-gray-800 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
            <button
              onClick={() => navigate('/')}
              className="text-blue-600 hover:text-blue-700 text-sm font-medium self-start"
            >
              ← Back to Programs
            </button>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
              {user ? (
                <>
                  <span className="text-sm text-gray-600 dark:text-gray-400 break-all sm:break-normal">
                    {profile?.name || profile?.email || 'User'} ({role})
                  </span>
                  <button
                    onClick={handleSignOut}
                    className="inline-flex items-center justify-center rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <button
                  onClick={() => navigate('/login')}
                  className="inline-flex items-center justify-center rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900"
                >
                  Sign In
                </button>
              )}
            </div>
          </div>
        </div>
      </nav>

      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-5 sm:p-8 space-y-4 sm:space-y-6">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-gray-900 dark:text-white mb-3">
              {program.title}
            </h1>
            
            {program.description ? (
              <p className="text-gray-700 dark:text-gray-200 leading-relaxed text-base">
                {program.description}
              </p>
            ) : (
              <p className="text-gray-400 dark:text-gray-500 italic text-sm">
                No description available
              </p>
            )}
          </div>

          {(program.start_date || program.end_date || totalDays) && (
            <div className="grid gap-3 sm:gap-4 sm:grid-cols-3 bg-gray-50 dark:bg-gray-900/40 border border-gray-200 dark:border-gray-700 rounded-xl p-4 sm:p-5">
              {program.start_date && (
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1">
                    Start Date
                  </p>
                  <p className="text-sm font-medium text-gray-900 dark:text-gray-100 break-words">
                    {new Date(program.start_date).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </p>
                </div>
              )}
              {program.end_date && (
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1">
                    End Date
                  </p>
                  <p className="text-sm font-medium text-gray-900 dark:text-gray-100 break-words">
                    {new Date(program.end_date).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </p>
                </div>
              )}
              {totalDays && (
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1">
                    Duration
                  </p>
                  <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                    {totalDays} {totalDays === 1 ? 'day' : 'days'}
                  </p>
                </div>
              )}
            </div>
          )}

          {role === 'student' && (
            <div className="mt-6 p-5 border-2 border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-900/30">
              {isEnrolled ? (
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 rounded">
                    ✓ Enrolled
                  </span>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    You are enrolled in this program.
                  </p>
                </div>
              ) : isApproved ? (
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 rounded">
                    ✓ Application Approved
                  </span>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Your application has been approved. You should be enrolled soon.
                  </p>
                </div>
              ) : isPending ? (
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200 rounded">
                    ⏳ Pending
                  </span>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Your application is pending approval.
                  </p>
                </div>
              ) : canApply ? (
                <div className="space-y-3">
                  <button
                    onClick={() => createApplicationMutation.mutate()}
                    disabled={createApplicationMutation.isPending}
                    className="w-full sm:w-auto px-8 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors shadow-md hover:shadow-lg"
                  >
                    {createApplicationMutation.isPending ? 'Applying...' : 'Apply to Program'}
                  </button>
                  {createApplicationMutation.isError && (
                    <p className="mt-2 text-sm text-red-600">
                      Failed to submit application. Please try again.
                    </p>
                  )}
                </div>
              ) : null}
            </div>
          )}

          {role === 'admin' && (
            <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded">
              <p className="text-blue-800 dark:text-blue-200">
                Admin view: You can manage this program and view all applications.
              </p>

              <div className="mt-4">
                <h4 className="text-sm font-semibold mb-2 text-blue-900 dark:text-blue-200">
                  Assign mentor to this program
                </h4>
                <div className="flex flex-col md:flex-row gap-2">
                  <select
                    value={selectedMentorId}
                    onChange={(e) => setSelectedMentorId(e.target.value)}
                    className="px-3 py-2 rounded border"
                  >
                    <option value="">Select mentor…</option>
                    {mentors?.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.email || m.id}
                      </option>
                    ))}
                  </select>
                  <button
                    disabled={!selectedMentorId || assignMentorMutation.isPending}
                    onClick={() => assignMentorMutation.mutate()}
                    className="px-4 py-2 bg-blue-700 text-white rounded hover:bg-blue-800 disabled:opacity-50"
                  >
                    {assignMentorMutation.isPending ? 'Assigning…' : 'Assign'}
                  </button>
                </div>
                {assignMentorMutation.isError && (
                  <p className="mt-2 text-sm text-red-600">
                    Failed to assign mentor (maybe already assigned).
                  </p>
                )}

                <div className="mt-3">
                  <p className="text-sm font-medium text-blue-900 dark:text-blue-200">
                    Current mentors:
                  </p>
                  {programMentors && programMentors.length === 0 ? (
                    <p className="text-sm text-blue-700 dark:text-blue-200">None assigned yet.</p>
                  ) : (
                    <ul className="list-disc pl-5 text-sm text-blue-800 dark:text-blue-200">
                      {programMentors?.map((pm) => (
                        <li key={`${pm.program_id}-${pm.mentor_id}`}>
                          {pm.mentor?.email || pm.mentor_id}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              <div className="mt-4 space-y-2">
                {programApplications && programApplications.length === 0 ? (
                  <p className="text-sm text-blue-700 dark:text-blue-200">
                    No applications yet.
                  </p>
                ) : (
                  programApplications?.map((app) => (
                    <div
                      key={app.id}
                      className="flex items-center justify-between gap-3 bg-white/60 dark:bg-black/20 rounded p-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">
                          {app.student?.email || app.student_id}
                        </p>
                        <p className="text-xs text-gray-600 dark:text-gray-300">
                          Status: {app.status}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {app.status === 'pending' && (
                          <button
                            onClick={() => approveMutation.mutate(app.id)}
                            disabled={approveMutation.isPending}
                            className="px-3 py-1.5 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50 text-sm"
                          >
                            {approvingApplicationId === app.id ? 'Approving…' : 'Approve'}
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
                {approveMutation.isError && (
                  <p className="text-sm text-red-600 mt-2">
                    Failed to approve application. Check Edge Function + admin role.
                  </p>
                )}
              </div>
            </div>
          )}

          {role === 'mentor' && (
            <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded">
              <div className="mt-4 space-y-2">
                {programEnrolments && programEnrolments.length === 0 ? (
                  <p className="text-sm text-gray-700 dark:text-gray-200">
                    No enrolled students yet.
                  </p>
                ) : (
                  programEnrolments?.map((enrol) => (
                    <div
                      key={enrol.id}
                      className="flex items-center justify-between gap-3 bg-white dark:bg-gray-800 rounded p-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">
                          {enrol.student?.email || enrol.student_id}
                        </p>
                        <p className="text-xs text-gray-500">
                          Enrolled: {new Date(enrol.enrolled_at).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};
