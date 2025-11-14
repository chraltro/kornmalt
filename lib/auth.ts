import { createClient } from '@/lib/supabase/server';
import { UserProfile, UserWithTenant } from '@/types/database';
import { redirect } from 'next/navigation';

/**
 * Get the current user from Supabase auth
 */
export async function getCurrentUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}

/**
 * Get the current user's profile with tenant information
 */
export async function getUserProfile(): Promise<UserWithTenant | null> {
  const supabase = await createClient();
  const user = await getCurrentUser();

  if (!user) {
    return null;
  }

  const { data: profile } = await supabase
    .from('user_profiles')
    .select(`
      *,
      tenant:tenants(*)
    `)
    .eq('id', user.id)
    .single();

  return profile as UserWithTenant | null;
}

/**
 * Require authentication - redirect to login if not authenticated
 */
export async function requireAuth() {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/login');
  }
  return user;
}

/**
 * Require a user profile with tenant - redirect to login if not found
 */
export async function requireProfile() {
  const profile = await getUserProfile();
  if (!profile) {
    redirect('/login');
  }
  return profile;
}

/**
 * Check if user has a specific role
 */
export async function hasRole(allowedRoles: string[]): Promise<boolean> {
  const profile = await getUserProfile();
  if (!profile || !profile.role) {
    return false;
  }
  return allowedRoles.includes(profile.role);
}

/**
 * Require a specific role - redirect if not authorized
 */
export async function requireRole(allowedRoles: string[]) {
  const isAuthorized = await hasRole(allowedRoles);
  if (!isAuthorized) {
    redirect('/dashboard');
  }
}

/**
 * Check if user is super admin
 */
export async function isSuperAdmin(): Promise<boolean> {
  return hasRole(['super_admin']);
}
