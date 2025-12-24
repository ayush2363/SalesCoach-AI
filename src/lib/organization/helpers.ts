/**
 * Organization Helper Functions
 *
 * Utility functions for organization management.
 */

import { createClient } from '@/lib/supabase/server';

/**
 * Generate a URL-friendly slug from a name
 */
export function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '') // Remove special characters
    .replace(/\s+/g, '-') // Replace spaces with hyphens
    .replace(/-+/g, '-') // Remove consecutive hyphens
    .replace(/^-|-$/g, ''); // Remove leading/trailing hyphens
}

/**
 * Generate a unique slug by checking database for conflicts
 */
export async function generateUniqueSlug(name: string): Promise<string> {
  const supabase = await createClient();
  const baseSlug = generateSlug(name);
  let slug = baseSlug;
  let counter = 0;

  while (true) {
    const { data } = await supabase
      .from('organizations')
      .select('id')
      .eq('slug', slug)
      .single();

    if (!data) {
      return slug;
    }

    counter++;
    slug = `${baseSlug}-${counter}`;
  }
}

/**
 * Generate a secure random token for invitations
 */
export function generateInviteToken(): string {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return Array.from(array, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

/**
 * Validate organization name
 */
export function validateOrganizationName(name: string): {
  valid: boolean;
  error?: string;
} {
  if (!name || name.trim().length === 0) {
    return { valid: false, error: 'Organization name is required' };
  }

  if (name.length < 2) {
    return { valid: false, error: 'Organization name must be at least 2 characters' };
  }

  if (name.length > 100) {
    return { valid: false, error: 'Organization name must be less than 100 characters' };
  }

  return { valid: true };
}

/**
 * Validate email format
 */
export function validateEmail(email: string): {
  valid: boolean;
  error?: string;
} {
  if (!email || email.trim().length === 0) {
    return { valid: false, error: 'Email is required' };
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return { valid: false, error: 'Invalid email format' };
  }

  return { valid: true };
}

/**
 * Check if an invitation has expired
 */
export function isInvitationExpired(expiresAt: string): boolean {
  return new Date(expiresAt) < new Date();
}

/**
 * Format organization role for display
 */
export function formatOrgRole(role: string): string {
  switch (role) {
    case 'owner':
      return 'Owner';
    case 'admin':
      return 'Admin';
    case 'member':
      return 'Member';
    default:
      return role;
  }
}

/**
 * Check if a role can manage other members
 */
export function canManageMembers(role: string | null): boolean {
  return role === 'owner' || role === 'admin';
}

/**
 * Check if a role can be changed by the current user's role
 */
export function canChangeRole(
  currentUserRole: string | null,
  targetRole: string,
  newRole: string
): boolean {
  // Only owner and admin can change roles
  if (currentUserRole !== 'owner' && currentUserRole !== 'admin') {
    return false;
  }

  // Cannot demote or change owners
  if (targetRole === 'owner') {
    return false;
  }

  // Cannot promote to owner
  if (newRole === 'owner') {
    return false;
  }

  return true;
}
