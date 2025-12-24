import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { getUserOrganization, getOrganizationMembers } from '@/lib/organization';
import { CreateOrganizationDialog } from '@/components/organization';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Building2,
  Users,
  Phone,
  Target,
  TrendingUp,
  TrendingDown,
  Minus,
  BarChart3,
  Settings,
} from 'lucide-react';
import type { OrganizationMember } from '@/types';

interface MemberStats {
  member: OrganizationMember;
  callCount: number;
  avgScore: number;
  talkRatio: number;
  trend: number;
}

async function getTeamStats(
  organizationId: string,
  members: OrganizationMember[]
): Promise<MemberStats[]> {
  const supabase = await createClient();

  // Get calls for all team members
  const memberIds = members.map((m) => m.userId);

  const { data: calls } = await supabase
    .from('calls')
    .select('user_id, score, metrics, status')
    .in('user_id', memberIds)
    .eq('status', 'analyzed');

  // Calculate stats per member
  const memberStats: MemberStats[] = members.map((member) => {
    const memberCalls = (calls || []).filter((c) => c.user_id === member.userId);
    const analyzedCalls = memberCalls.filter((c) => c.score != null);

    const callCount = memberCalls.length;
    const avgScore =
      analyzedCalls.length > 0
        ? Math.round(
            analyzedCalls.reduce((sum, c) => sum + (c.score || 0), 0) / analyzedCalls.length
          )
        : 0;
    const talkRatio =
      analyzedCalls.length > 0
        ? Math.round(
            analyzedCalls.reduce((sum, c) => sum + (c.metrics?.talkRatio || 50), 0) /
              analyzedCalls.length
          )
        : 50;

    return {
      member,
      callCount,
      avgScore,
      talkRatio,
      trend: 0, // Would need historical data to calculate
    };
  });

  // Sort by average score descending
  return memberStats.sort((a, b) => b.avgScore - a.avgScore);
}

async function getTeamMetrics(organizationId: string, members: OrganizationMember[]) {
  const supabase = await createClient();
  const memberIds = members.map((m) => m.userId);

  const { data: calls } = await supabase
    .from('calls')
    .select('score, metrics, status')
    .in('user_id', memberIds)
    .eq('status', 'analyzed');

  const analyzedCalls = (calls || []).filter((c) => c.score != null);
  const totalCalls = calls?.length || 0;
  const avgScore =
    analyzedCalls.length > 0
      ? Math.round(analyzedCalls.reduce((sum, c) => sum + (c.score || 0), 0) / analyzedCalls.length)
      : 0;
  const avgTalkRatio =
    analyzedCalls.length > 0
      ? Math.round(
          analyzedCalls.reduce((sum, c) => sum + (c.metrics?.talkRatio || 50), 0) /
            analyzedCalls.length
        )
      : 50;

  return {
    totalCalls,
    avgScore,
    avgTalkRatio,
    activeMembers: members.length,
  };
}

export default async function TeamPage() {
  const { organization, role } = await getUserOrganization();

  // If user is not in an organization, show create option
  if (!organization) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Team Performance</h1>
          <p className="text-muted-foreground">
            Monitor your team&apos;s sales performance and coaching progress
          </p>
        </div>

        <Card className="max-w-lg mx-auto">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
              <Building2 className="h-8 w-8 text-primary" />
            </div>
            <CardTitle>Create Your Team</CardTitle>
            <CardDescription>
              Create an organization to start tracking your team&apos;s performance and collaborate
              with team members.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-4">
            <CreateOrganizationDialog />
            <p className="text-sm text-muted-foreground text-center">
              Once you create an organization, you can invite team members and view their
              performance metrics.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const isAdmin = role === 'owner' || role === 'admin';
  const members = await getOrganizationMembers(organization.id);
  const teamStats = await getTeamStats(organization.id, members);
  const metrics = await getTeamMetrics(organization.id, members);

  // Non-admins can only see their own stats
  if (!isAdmin) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Team Performance</h1>
          <p className="text-muted-foreground">
            You&apos;re part of {organization.name}
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Team Access</CardTitle>
            <CardDescription>
              Contact your team admin to view full team analytics.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-3 text-muted-foreground">
              <Users className="h-5 w-5" />
              <span>{members.length} team members</span>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getTalkRatioStatus = (ratio: number) => {
    if (ratio >= 40 && ratio <= 60) return 'bg-green-100 text-green-800';
    if (ratio >= 30 && ratio <= 70) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  const getInitials = (name: string | null, email: string) => {
    if (name) {
      return name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);
    }
    return email.slice(0, 2).toUpperCase();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Team Performance</h1>
          <p className="text-muted-foreground">{organization.name}</p>
        </div>
        <Link href="/settings/organization/members">
          <Button variant="outline">
            <Settings className="mr-2 h-4 w-4" />
            Manage Team
          </Button>
        </Link>
      </div>

      {/* Metrics Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Team Avg Score</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${getScoreColor(metrics.avgScore)}`}>
              {metrics.avgScore || '--'}
            </div>
            <p className="text-xs text-muted-foreground">Across all analyzed calls</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Calls</CardTitle>
            <Phone className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.totalCalls}</div>
            <p className="text-xs text-muted-foreground">Team total</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Avg Talk Ratio</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.avgTalkRatio}%</div>
            <p className="text-xs text-muted-foreground">Ideal: 40-60%</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Active Reps</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.activeMembers}</div>
            <p className="text-xs text-muted-foreground">Team members</p>
          </CardContent>
        </Card>
      </div>

      {/* Rep Performance Table */}
      <Card>
        <CardHeader>
          <CardTitle>Rep Performance</CardTitle>
          <CardDescription>Performance metrics for each team member</CardDescription>
        </CardHeader>
        <CardContent>
          {teamStats.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Users className="mx-auto h-8 w-8 mb-2" />
              <p>No team performance data yet</p>
              <p className="text-sm">Team members need to analyze calls to see stats here.</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Rep</TableHead>
                  <TableHead className="text-center">Calls</TableHead>
                  <TableHead className="text-center">Avg Score</TableHead>
                  <TableHead className="text-center">Talk Ratio</TableHead>
                  <TableHead className="text-center">Trend</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {teamStats.map((stat) => (
                  <TableRow key={stat.member.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8">
                          <AvatarImage src={stat.member.user?.avatarUrl || undefined} />
                          <AvatarFallback className="text-xs">
                            {getInitials(
                              stat.member.user?.fullName || null,
                              stat.member.user?.email || ''
                            )}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium">
                            {stat.member.user?.fullName || 'Unknown'}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {stat.member.user?.email}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">{stat.callCount}</TableCell>
                    <TableCell className="text-center">
                      <span className={`font-semibold ${getScoreColor(stat.avgScore)}`}>
                        {stat.avgScore || '--'}
                      </span>
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge variant="outline" className={getTalkRatioStatus(stat.talkRatio)}>
                        {stat.talkRatio}%
                      </Badge>
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex items-center justify-center gap-1">
                        {stat.trend > 0 ? (
                          <TrendingUp className="h-4 w-4 text-green-600" />
                        ) : stat.trend < 0 ? (
                          <TrendingDown className="h-4 w-4 text-red-600" />
                        ) : (
                          <Minus className="h-4 w-4 text-muted-foreground" />
                        )}
                        <span
                          className={`text-sm ${
                            stat.trend > 0
                              ? 'text-green-600'
                              : stat.trend < 0
                                ? 'text-red-600'
                                : 'text-muted-foreground'
                          }`}
                        >
                          {stat.trend > 0 ? '+' : ''}
                          {stat.trend}
                        </span>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
