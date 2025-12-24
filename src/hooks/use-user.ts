'use client';

import { createClient } from '@/lib/supabase/client';
import { User, Session } from '@supabase/supabase-js';
import { useEffect, useState, useCallback } from 'react';

interface UseUserReturn {
  user: User | null;
  session: Session | null;
  loading: boolean;
  error: Error | null;
  signOut: () => Promise<void>;
  refreshSession: () => Promise<void>;
}

export function useUser(): UseUserReturn {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refreshSession = useCallback(async () => {
    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.refreshSession();

      if (error) {
        setError(error);
        return;
      }

      setSession(data.session);
      setUser(data.session?.user ?? null);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to refresh session'));
    }
  }, []);

  const signOut = useCallback(async () => {
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      setUser(null);
      setSession(null);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to sign out'));
    }
  }, []);

  useEffect(() => {
    const supabase = createClient();

    // Get initial user
    const getUser = async () => {
      try {
        const { data: { user }, error } = await supabase.auth.getUser();

        if (error) {
          setError(error);
          setLoading(false);
          return;
        }

        setUser(user);

        // Also get the session
        const { data: { session } } = await supabase.auth.getSession();
        setSession(session);
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to get user'));
      } finally {
        setLoading(false);
      }
    };

    getUser();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        setLoading(false);

        // Clear error on successful auth events
        if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
          setError(null);
        }
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  return {
    user,
    session,
    loading,
    error,
    signOut,
    refreshSession,
  };
}
