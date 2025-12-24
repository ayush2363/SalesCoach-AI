'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { getSupabaseClient } from '@/lib/supabase/client';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Mail, Clock, Trash2, Loader2, Copy, Check } from 'lucide-react';
import type { OrganizationInvitation } from '@/types';

interface PendingInvitationsProps {
  invitations: OrganizationInvitation[];
  organizationId: string;
  onInvitationRevoked?: () => void;
}

export function PendingInvitations({
  invitations,
  organizationId,
  onInvitationRevoked,
}: PendingInvitationsProps) {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);
  const [inviteToRevoke, setInviteToRevoke] = useState<OrganizationInvitation | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleRevoke = async () => {
    if (!inviteToRevoke) return;

    setLoading(inviteToRevoke.id);
    try {
      const supabase = getSupabaseClient();

      const { error } = await supabase
        .from('organization_invitations')
        .delete()
        .eq('id', inviteToRevoke.id)
        .eq('organization_id', organizationId);

      if (error) {
        console.error('Failed to revoke invitation:', error);
        return;
      }

      onInvitationRevoked?.();
      router.refresh();
    } catch (error) {
      console.error('Failed to revoke invitation:', error);
    } finally {
      setLoading(null);
      setInviteToRevoke(null);
    }
  };

  const handleCopyLink = async (invitation: OrganizationInvitation) => {
    const inviteUrl = `${window.location.origin}/invite/${invitation.token}`;
    await navigator.clipboard.writeText(inviteUrl);
    setCopiedId(invitation.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const isExpired = (expiresAt: string) => new Date(expiresAt) < new Date();

  const getTimeRemaining = (expiresAt: string) => {
    const now = new Date();
    const expires = new Date(expiresAt);
    const diff = expires.getTime() - now.getTime();

    if (diff <= 0) return 'Expired';

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));

    if (days > 0) return `${days}d ${hours}h remaining`;
    return `${hours}h remaining`;
  };

  if (invitations.length === 0) {
    return (
      <div className="rounded-lg border border-dashed p-8 text-center">
        <Mail className="mx-auto h-8 w-8 text-muted-foreground" />
        <p className="mt-2 text-sm text-muted-foreground">No pending invitations</p>
      </div>
    );
  }

  return (
    <>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Email</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Expires</TableHead>
              <TableHead className="w-[100px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {invitations.map((invitation) => (
              <TableRow key={invitation.id} className={isExpired(invitation.expiresAt) ? 'opacity-50' : ''}>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <span>{invitation.email}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant="outline">
                    {invitation.role.charAt(0).toUpperCase() + invitation.role.slice(1)}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1 text-sm">
                    <Clock className="h-3 w-3 text-muted-foreground" />
                    <span
                      className={
                        isExpired(invitation.expiresAt) ? 'text-destructive' : 'text-muted-foreground'
                      }
                    >
                      {getTimeRemaining(invitation.expiresAt)}
                    </span>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleCopyLink(invitation)}
                      disabled={isExpired(invitation.expiresAt)}
                      title="Copy invite link"
                    >
                      {copiedId === invitation.id ? (
                        <Check className="h-4 w-4 text-green-600" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setInviteToRevoke(invitation)}
                      disabled={loading === invitation.id}
                      title="Revoke invitation"
                    >
                      {loading === invitation.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Trash2 className="h-4 w-4 text-destructive" />
                      )}
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <AlertDialog open={!!inviteToRevoke} onOpenChange={() => setInviteToRevoke(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Revoke Invitation</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to revoke the invitation for {inviteToRevoke?.email}? They
              will no longer be able to join using this invitation link.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleRevoke}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Revoke
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
