'use client';

import { useEffect, useState } from 'react';
import { getSupabaseClient } from '@/lib/supabase/client';
import { PendingInvitations } from './PendingInvitations';
import { Loader2 } from 'lucide-react';
import type { OrganizationInvitation } from '@/types';

interface PendingInvitationsLoaderProps {
  organizationId: string;
}

export function PendingInvitationsLoader({ organizationId }: PendingInvitationsLoaderProps) {
  const [invitations, setInvitations] = useState<OrganizationInvitation[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchInvitations = async () => {
    const supabase = getSupabaseClient();

    const { data } = await supabase
      .from('organization_invitations')
      .select('*')
      .eq('organization_id', organizationId)
      .is('accepted_at', null)
      .order('created_at', { ascending: false });

    if (data) {
      setInvitations(
        data.map((inv) => ({
          id: inv.id,
          organizationId: inv.organization_id,
          email: inv.email,
          role: inv.role as 'admin' | 'member',
          token: inv.token,
          invitedBy: inv.invited_by,
          expiresAt: inv.expires_at,
          acceptedAt: inv.accepted_at,
          createdAt: inv.created_at,
        }))
      );
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchInvitations();
  }, [organizationId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <PendingInvitations
      invitations={invitations}
      organizationId={organizationId}
      onInvitationRevoked={fetchInvitations}
    />
  );
}
