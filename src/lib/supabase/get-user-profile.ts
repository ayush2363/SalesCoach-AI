import { createClient } from './server';

export interface UserProfile {
  id: string;
  email: string;
  fullName: string | null;
  companyName: string | null;
  avatarUrl: string | null;
  role: 'manager' | 'rep' | 'admin';
  createdAt: string;
  updatedAt: string;
}

export interface ProfileUpdateData {
  fullName?: string;
  companyName?: string;
  avatarUrl?: string;
}

/**
 * Get the current user's profile (server-side)
 * Returns null if not authenticated or profile not found
 */
export async function getUserProfile(): Promise<UserProfile | null> {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: profile, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  if (error || !profile) {
    // If profile doesn't exist, create a basic one from auth user
    // This handles edge cases where trigger might not have fired
    return {
      id: user.id,
      email: user.email || '',
      fullName: user.user_metadata?.full_name || null,
      companyName: null,
      avatarUrl: user.user_metadata?.avatar_url || null,
      role: 'manager',
      createdAt: user.created_at,
      updatedAt: user.updated_at || user.created_at,
    };
  }

  return {
    id: profile.id,
    email: profile.email,
    fullName: profile.full_name,
    companyName: profile.company_name,
    avatarUrl: profile.avatar_url,
    role: profile.role,
    createdAt: profile.created_at,
    updatedAt: profile.updated_at,
  };
}

/**
 * Update the current user's profile (server-side)
 */
export async function updateUserProfile(
  data: ProfileUpdateData
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: 'Not authenticated' };
  }

  const updateData: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };

  if (data.fullName !== undefined) {
    updateData.full_name = data.fullName;
  }
  if (data.companyName !== undefined) {
    updateData.company_name = data.companyName;
  }
  if (data.avatarUrl !== undefined) {
    updateData.avatar_url = data.avatarUrl;
  }

  const { error } = await supabase
    .from('profiles')
    .update(updateData)
    .eq('id', user.id);

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true };
}

/**
 * Get a user's initials from their name or email
 */
export function getUserInitials(profile: UserProfile): string {
  if (profile.fullName) {
    return profile.fullName
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }

  // Fall back to email
  return profile.email.charAt(0).toUpperCase();
}

/**
 * Get a display name for the user
 */
export function getUserDisplayName(profile: UserProfile): string {
  return profile.fullName || profile.email.split('@')[0];
}
