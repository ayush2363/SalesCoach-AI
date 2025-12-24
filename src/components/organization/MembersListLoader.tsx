'use client';

import { useEffect, useState } from 'react';
import { getSupabaseClient } from '@/lib/supabase/client';
import { MembersList } from './MembersList';
import { Loader2 } from 'lucide-react';
import type { OrganizationMember, OrganizationRole } from '@/types';

interface MembersListLoaderProps {
  organizationId: string;
  currentUserId: string;
  currentUserRole: OrganizationRole;
}

interface ProfileData {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
}

export function MembersListLoader({
  organizationId,
  currentUserId,
  currentUserRole,
}: MembersListLoaderProps) {
  const [members, setMembers] = useState<OrganizationMember[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchMembers = async () => {
    const supabase = getSupabaseClient();

    // Fetch members first
    const { data: membersData, error: membersError } = await supabase
      .from('organization_members')
      .select('*')
      .eq('organization_id', organizationId)
      .order('joined_at', { ascending: true });

    if (membersError) {
      console.error('Error fetching members:', membersError);
      setLoading(false);
      return;
    }

    if (!membersData || membersData.length === 0) {
      setMembers([]);
      setLoading(false);
      return;
    }

    // Get user IDs to fetch profiles
    const userIds = membersData.map((m) => m.user_id);

    // Fetch profiles separately
    const { data: profilesData, error: profilesError } = await supabase
      .from('profiles')
      .select('id, email, full_name, avatar_url')
      .in('id', userIds);

    if (profilesError) {
      console.error('Error fetching profiles:', profilesError);
    }

    // Create a map of profiles by user ID
    const profilesMap = new Map<string, ProfileData>();
    if (profilesData) {
      profilesData.forEach((profile) => {
        profilesMap.set(profile.id, profile);
      });
    }

    // Combine members with their profiles
    setMembers(
      membersData.map((member) => {
        const profile = profilesMap.get(member.user_id);
        return {
          id: member.id,
          organizationId: member.organization_id,
          userId: member.user_id,
          role: member.role as OrganizationRole,
          invitedBy: member.invited_by,
          invitedAt: member.invited_at,
          joinedAt: member.joined_at,
          createdAt: member.created_at,
          updatedAt: member.updated_at,
          user: profile
            ? {
                id: profile.id,
                email: profile.email,
                fullName: profile.full_name,
                avatarUrl: profile.avatar_url,
              }
            : undefined,
        };
      })
    );
    setLoading(false);
  };

  useEffect(() => {
    fetchMembers();
  }, [organizationId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <MembersList
      members={members}
      currentUserId={currentUserId}
      currentUserRole={currentUserRole}
      organizationId={organizationId}
      onMemberUpdated={fetchMembers}
    />
  );
}
