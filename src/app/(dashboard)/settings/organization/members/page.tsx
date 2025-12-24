import { redirect } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { getUserOrganization } from '@/lib/organization';
import { MembersListLoader, PendingInvitationsLoader, InviteMemberDialog } from '@/components/organization';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeft, Users, Mail } from 'lucide-react';

export default async function MembersPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const { organization, role } = await getUserOrganization();

  if (!organization) {
    redirect('/settings/organization');
  }

  const isAdmin = role === 'owner' || role === 'admin';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/settings/organization">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold">Team Members</h1>
            <p className="text-muted-foreground">
              {isAdmin
                ? 'Manage your organization members and invitations.'
                : 'View your team members.'}
            </p>
          </div>
        </div>
        {isAdmin && <InviteMemberDialog organizationId={organization.id} />}
      </div>

      {isAdmin ? (
        <Tabs defaultValue="members" className="space-y-4">
          <TabsList>
            <TabsTrigger value="members" className="gap-2">
              <Users className="h-4 w-4" />
              Members
            </TabsTrigger>
            <TabsTrigger value="invitations" className="gap-2">
              <Mail className="h-4 w-4" />
              Pending Invitations
            </TabsTrigger>
          </TabsList>

          <TabsContent value="members">
            <MembersListLoader
              organizationId={organization.id}
              currentUserId={user.id}
              currentUserRole={role!}
            />
          </TabsContent>

          <TabsContent value="invitations">
            <PendingInvitationsLoader organizationId={organization.id} />
          </TabsContent>
        </Tabs>
      ) : (
        <MembersListLoader
          organizationId={organization.id}
          currentUserId={user.id}
          currentUserRole={role!}
        />
      )}
    </div>
  );
}
