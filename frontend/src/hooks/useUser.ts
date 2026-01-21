import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { fetchUserProfile } from '../lib/api';
import type { Profile } from '../types';
import type { Session } from '@supabase/supabase-js';

export const useUser = () => {
  const [session, setSession] = useState<Session | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  const userId = session?.user?.id;

  const {
    data: profile,
    isLoading,
    error,
  } = useQuery<Profile | null>({
    queryKey: ['profile', userId],
    queryFn: () => (userId ? fetchUserProfile(userId) : Promise.resolve(null)),
    enabled: !!userId,
  });

  return {
    session,
    user: session?.user ?? null,
    profile,
    isLoading,
    error,
    role: profile?.role ?? null,
  };
};
