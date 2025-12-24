import { redirect } from 'next/navigation';
import Link from 'next/link';
import { getUserOrganization, getOrganizationMembers } from '@/lib/organization';
import { CreateOrganizationDialog } from '@/components/organization';
import { InviteMemberDialog } from '@/components/organization';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Building2, Users, Settings, ChevronRight, Crown, Shield } from 'lucide-react';

export default async function OrganizationSettingsPage() {
  const { organization, role } = await getUserOrganization();

  // If user is not in an organization, show create option
  if (!organization) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Organization</h1>
          <p className="text-muted-foreground">
            Create or join an organization to collaborate with your team.
          </p>
        </div>

        <Card className="max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
              <Building2 className="h-8 w-8 text-primary" />
            </div>
            <CardTitle>No Organization</CardTitle>
            <CardDescription>
              You&apos;re not part of an organization yet. Create one to start collaborating with your team.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center">
            <CreateOrganizationDialog />
          </CardContent>
        </Card>
      </div>
    );
  }

  const isAdmin = role === 'owner' || role === 'admin';
  const members = await getOrganizationMembers(organization.id);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Organization Settings</h1>
          <p className="text-muted-foreground">
            Manage your organization and team members.
          </p>
        </div>
        {isAdmin && <InviteMemberDialog organizationId={organization.id} />}
      </div>

      {/* Organization Info Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                <Building2 className="h-6 w-6 text-primary" />
              </div>
              <div>
                <CardTitle>{organization.name}</CardTitle>
                <CardDescription>/{organization.slug}</CardDescription>
              </div>
            </div>
            <Badge variant={role === 'owner' ? 'default' : 'secondary'} className="gap-1">
              {role === 'owner' ? <Crown className="h-3 w-3" /> : <Shield className="h-3 w-3" />}
              {role ? role.charAt(0).toUpperCase() + role.slice(1) : 'Member'}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-lg border p-4">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Users className="h-4 w-4" />
                Team Members
              </div>
              <p className="mt-1 text-2xl font-bold">{members.length}</p>
            </div>
            <div className="rounded-lg border p-4">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Settings className="h-4 w-4" />
                Your Role
              </div>
              <p className="mt-1 text-2xl font-bold capitalize">{role}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Links */}
      <div className="grid gap-4 sm:grid-cols-2">
        <Link href="/settings/organization/members">
          <Card className="cursor-pointer transition-colors hover:bg-muted/50">
            <CardContent className="flex items-center justify-between p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100">
                  <Users className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="font-medium">Team Members</p>
                  <p className="text-sm text-muted-foreground">
                    {isAdmin ? 'Manage your team' : 'View team members'}
                  </p>
                </div>
              </div>
              <ChevronRight className="h-5 w-5 text-muted-foreground" />
            </CardContent>
          </Card>
        </Link>

        <Link href="/dashboard/team">
          <Card className="cursor-pointer transition-colors hover:bg-muted/50">
            <CardContent className="flex items-center justify-between p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100">
                  <Settings className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <p className="font-medium">Team Analytics</p>
                  <p className="text-sm text-muted-foreground">View team performance</p>
                </div>
              </div>
              <ChevronRight className="h-5 w-5 text-muted-foreground" />
            </CardContent>
          </Card>
        </Link>
      </div>

      {/* Danger Zone for Owners */}
      {role === 'owner' && (
        <Card className="border-destructive/50">
          <CardHeader>
            <CardTitle className="text-destructive">Danger Zone</CardTitle>
            <CardDescription>
              Irreversible actions that affect your entire organization.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="destructive" disabled>
              Delete Organization
            </Button>
            <p className="mt-2 text-xs text-muted-foreground">
              This action cannot be undone. All team data will be permanently deleted.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
