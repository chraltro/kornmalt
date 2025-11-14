'use client';

import { createClient } from '@/lib/supabase/client';
import { UserWithTenant } from '@/types/database';
import { User } from '@supabase/supabase-js';
import { useEffect, useState } from 'react';

export function useUser() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserWithTenant | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = createClient();

    // Get initial user
    const getUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      setUser(user);

      if (user) {
        // Get user profile
        const { data: profile } = await supabase
          .from('user_profiles')
          .select(`
            *,
            tenant:tenants(*)
          `)
          .eq('id', user.id)
          .single();

        setProfile(profile as UserWithTenant);
      }

      setLoading(false);
    };

    getUser();

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      setUser(session?.user ?? null);

      if (session?.user) {
        const { data: profile } = await supabase
          .from('user_profiles')
          .select(`
            *,
            tenant:tenants(*)
          `)
          .eq('id', session.user.id)
          .single();

        setProfile(profile as UserWithTenant);
      } else {
        setProfile(null);
      }

      setLoading(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  return { user, profile, loading };
}
