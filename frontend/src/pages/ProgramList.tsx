import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { fetchPrograms, fetchApplication, fetchEnrolment, fetchMentorPrograms, createProgram } from '../lib/api';
import { useUser } from '../hooks/useUser';
import { ProgramCard } from '../components/ProgramCard';
import { LoadingState } from '../components/LoadingState';
import { Footer } from '../components/Footer';
import { supabase } from '../lib/supabase';
import { useState } from 'react';

export const ProgramList = () => {
  const { profile, role, user } = useUser();
  const queryClient = useQueryClient();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const navigate = useNavigate();

  const { data: programs, isLoading, error } = useQuery({
    queryKey: ['programs', role, user?.id],
    queryFn: async () => {
      if (role === 'mentor' && user?.id) {
        return fetchMentorPrograms(user.id);
      }
      return fetchPrograms();
    },
  });

  const createProgramMutation = useMutation({
    mutationFn: () =>
      createProgram(
        title.trim(),
        description.trim(),
        startDate || undefined,
        endDate || undefined
      ),
    onSuccess: () => {
      setTitle('');
      setDescription('');
      setStartDate('');
      setEndDate('');
      queryClient.invalidateQueries({ queryKey: ['programs'] });
    },
  });

  const { data: applications } = useQuery({
    queryKey: ['applications', user?.id],
    queryFn: async () => {
      if (!user?.id || role !== 'student' || !programs) return [];
      
      const appPromises = programs.map((program) =>
        fetchApplication(program.id, user.id)
      );
      return Promise.all(appPromises);
    },
    enabled: !!user && role === 'student' && !!programs,
  });

  const { data: enrolments } = useQuery({
    queryKey: ['enrolments', user?.id],
    queryFn: async () => {
      if (!user?.id || role !== 'student' || !programs) return [];
      
      const enrolPromises = programs.map((program) =>
        fetchEnrolment(program.id, user.id)
      );
      return Promise.all(enrolPromises);
    },
    enabled: !!user && role === 'student' && !!programs,
  });

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate('/');
  };

  if (isLoading) return <LoadingState />;

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">Error loading programs</p>
          <p className="text-gray-600">{error.message}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col">
      <nav className="bg-white dark:bg-gray-800 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <h1 className="text-2xl font-bold">Learn with Leaders</h1>
            <div className="flex items-center gap-4">
              {user ? (
                <>
                  <span className="text-sm text-gray-600 dark:text-gray-400">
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
                <Link
                  to="/login"
                  className="inline-flex items-center justify-center rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900"
                >
                  Sign In
                </Link>
              )}
            </div>
          </div>
        </div>
      </nav>

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h2 className="text-3xl font-bold mb-6">Programs</h2>
        
        {!user && (
          <div className="mb-6 p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded">
            <p className="text-yellow-800 dark:text-yellow-200">
              Please sign in to view and apply to programs.
            </p>
          </div>
        )}

        {role === 'admin' && (
          <div className="mb-6 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
            <h3 className="text-lg font-semibold mb-3">Create Program</h3>
            <div className="grid gap-3 md:grid-cols-5">
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Program title"
                className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 shadow-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:placeholder:text-gray-500 dark:focus:ring-offset-gray-900"
              />
              <input
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Description (optional)"
                className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 shadow-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:placeholder:text-gray-500 dark:focus:ring-offset-gray-900"
              />
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:focus:ring-offset-gray-900"
                placeholder="Start date"
              />
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:focus:ring-offset-gray-900"
                placeholder="End date"
              />
              <button
                disabled={!title.trim() || createProgramMutation.isPending}
                onClick={() => createProgramMutation.mutate()}
                className="inline-flex items-center justify-center rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-blue-700 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900"
              >
                {createProgramMutation.isPending ? 'Creating…' : 'Create'}
              </button>
            </div>
            {createProgramMutation.isError && (
              <p className="mt-2 text-sm text-red-600">
                Failed to create program. Make sure you are admin and RLS is updated.
              </p>
            )}
          </div>
        )}

        {programs && programs.length === 0 ? (
          <p className="text-gray-600 dark:text-gray-400">
            {role === 'mentor'
              ? 'No assigned programs yet.'
              : 'No programs available.'}
          </p>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {programs?.map((program) => {
              const application = applications?.find(
                (app) => app?.program_id === program.id
              );
              const enrolment = enrolments?.find(
                (enrol) => enrol?.program_id === program.id
              );

              return (
                <ProgramCard
                  key={program.id}
                  program={program}
                  role={role}
                  applicationStatus={application?.status || null}
                  isEnrolled={!!enrolment}
                />
              );
            })}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};
