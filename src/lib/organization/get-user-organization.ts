/**
 * Organization Utilities
 *
 * Functions for fetching user's organization and membership data.
 */

import { createClient } from '@/lib/supabase/server';
import type {
  Organization,
  OrganizationMember,
  OrganizationRole,
  DbOrganization,
  DbOrganizationMember,
  UserWithOrganization,
} from '@/types';

/**
 * Transform database organization to app format
 */
export function transformDbOrganization(dbOrg: DbOrganization): Organization {
  return {
    id: dbOrg.id,
    name: dbOrg.name,
    slug: dbOrg.slug,
    logoUrl: dbOrg.logo_url,
    settings: dbOrg.settings || {},
    createdAt: dbOrg.created_at,
    updatedAt: dbOrg.updated_at,
  };
}

/**
 * Transform database organization member to app format
 */
export function transformDbOrganizationMember(
  dbMember: DbOrganizationMember & {
    profiles?: {
      id: string;
      email: string;
      full_name: string | null;
      avatar_url: string | null;
    };
  }
): OrganizationMember {
  return {
    id: dbMember.id,
    organizationId: dbMember.organization_id,
    userId: dbMember.user_id,
    role: dbMember.role,
    invitedBy: dbMember.invited_by,
    invitedAt: dbMember.invited_at,
    joinedAt: dbMember.joined_at,
    createdAt: dbMember.created_at,
    updatedAt: dbMember.updated_at,
    user: dbMember.profiles
      ? {
          id: dbMember.profiles.id,
          email: dbMember.profiles.email,
          fullName: dbMember.profiles.full_name,
          avatarUrl: dbMember.profiles.avatar_url,
        }
      : undefined,
  };
}

/**
 * Get the current user's organization membership
 * Returns the organization, role, and membership details
 */
export async function getUserOrganization(): Promise<{
  organization: Organization | null;
  membership: OrganizationMember | null;
  role: OrganizationRole | null;
}> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { organization: null, membership: null, role: null };
  }

  // Get user's organization membership with organization data
  const { data: membershipData, error: membershipError } = await supabase
    .from('organization_members')
    .select(
      `
      *,
      organizations (*)
    `
    )
    .eq('user_id', user.id)
    .single();

  if (membershipError || !membershipData) {
    return { organization: null, membership: null, role: null };
  }

  const organization = membershipData.organizations
    ? transformDbOrganization(membershipData.organizations as DbOrganization)
    : null;

  const membership = transformDbOrganizationMember(membershipData as DbOrganizationMember);

  return {
    organization,
    membership,
    role: membershipData.role as OrganizationRole,
  };
}

/**
 * Get organization by ID (must be a member)
 */
export async function getOrganizationById(
  organizationId: string
): Promise<Organization | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('organizations')
    .select('*')
    .eq('id', organizationId)
    .single();

  if (error || !data) {
    return null;
  }

  return transformDbOrganization(data);
}

/**
 * Get all members of an organization
 */
export async function getOrganizationMembers(
  organizationId: string
): Promise<OrganizationMember[]> {
  const supabase = await createClient();

  // Fetch members first
  const { data: membersData, error: membersError } = await supabase
    .from('organization_members')
    .select('*')
    .eq('organization_id', organizationId)
    .order('joined_at', { ascending: true });

  if (membersError || !membersData || membersData.length === 0) {
    return [];
  }

  // Get user IDs to fetch profiles
  const userIds = membersData.map((m) => m.user_id);

  // Fetch profiles separately
  const { data: profilesData } = await supabase
    .from('profiles')
    .select('id, email, full_name, avatar_url')
    .in('id', userIds);

  // Create a map of profiles by user ID
  const profilesMap = new Map<
    string,
    { id: string; email: string; full_name: string | null; avatar_url: string | null }
  >();
  if (profilesData) {
    profilesData.forEach((profile) => {
      profilesMap.set(profile.id, profile);
    });
  }

  // Combine members with their profiles
  return membersData.map((member) => {
    const profile = profilesMap.get(member.user_id);
    return transformDbOrganizationMember({
      ...member,
      profiles: profile,
    } as DbOrganizationMember & {
      profiles?: {
        id: string;
        email: string;
        full_name: string | null;
        avatar_url: string | null;
      };
    });
  });
}

/**
 * Check if user is admin or owner of their organization
 */
export async function isUserOrgAdmin(): Promise<boolean> {
  const { role } = await getUserOrganization();
  return role === 'owner' || role === 'admin';
}

/**
 * Get user with full organization context
 */
export async function getUserWithOrganization(): Promise<UserWithOrganization | null> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  // Get profile
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  // Get organization membership
  const { organization, role } = await getUserOrganization();

  return {
    id: user.id,
    email: user.email || '',
    fullName: profile?.full_name || null,
    companyName: profile?.company_name || null,
    avatarUrl: profile?.avatar_url || null,
    role: profile?.role || 'manager',
    organizationId: profile?.organization_id || null,
    createdAt: profile?.created_at || user.created_at,
    updatedAt: profile?.updated_at || user.created_at,
    organization,
    organizationRole: role,
  };
}
