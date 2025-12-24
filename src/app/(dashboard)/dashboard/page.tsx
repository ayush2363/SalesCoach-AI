import { createClient } from '@/lib/supabase/server';
import { getUserOrganization, getOrganizationMembers } from '@/lib/organization';
import { MetricCard } from '@/components/dashboard/MetricCard';
import { ScoreTrendChart } from '@/components/dashboard/ScoreTrendChart';
import { TopPerformersList } from '@/components/dashboard/TopPerformersList';
import { RecentCallsList } from '@/components/dashboard/RecentCallsList';
import {
  Target,
  Phone,
  MessageSquare,
  GraduationCap,
} from 'lucide-react';
import type { Call } from '@/types';

export const metadata = {
  title: 'Dashboard | SalesCoach AI',
  description: 'View your sales coaching dashboard with key metrics and insights.',
};

// Transform database call to app format
function transformDbCall(dbCall: any, repName?: string): Call {
  return {
    id: dbCall.id,
    userId: dbCall.user_id,
    title: dbCall.title,
    prospect: {
      name: dbCall.prospect_name || 'Unknown',
      company: dbCall.prospect_company || 'Unknown',
      role: dbCall.prospect_role,
    },
    repName: repName || dbCall.rep_name || 'You',
    date: dbCall.date,
    duration: dbCall.duration || 0,
    transcriptText: dbCall.transcript_text || '',
    audioUrl: dbCall.audio_url,
    summary: dbCall.summary || '',
    score: dbCall.score || 0,
    scoreBreakdown: dbCall.score_breakdown || { overall: 0, categories: {} },
    metrics: dbCall.metrics || {
      talkRatio: 50,
      questionCount: 0,
      longestMonologue: 0,
      fillerWordCount: 0,
      sentiment: 'neutral',
      engagementScore: 50,
    },
    objections: dbCall.objections || [],
    coachingTips: dbCall.coaching_tips || { summary: '', strengths: [], improvements: [], actionItems: [] },
    tags: dbCall.tags || [],
    status: dbCall.status,
    errorMessage: dbCall.error_message,
    createdAt: dbCall.created_at,
    updatedAt: dbCall.updated_at,
  };
}

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  // Get user's organization and role
  const { organization, role } = await getUserOrganization();
  const isAdmin = role === 'owner' || role === 'admin';

  // Determine which calls to fetch (own or team)
  let calls: any[] = [];
  let members: { userId: string; user?: { fullName: string | null; email: string; avatarUrl?: string | null } }[] = [];

  if (user) {
    if (organization && isAdmin) {
      // Fetch team members
      members = await getOrganizationMembers(organization.id);
      const memberIds = members.map((m) => m.userId);

      // Fetch all team calls
      const { data } = await supabase
        .from('calls')
        .select('*')
        .in('user_id', memberIds)
        .order('created_at', { ascending: false })
        .limit(50);

      calls = data || [];
    } else {
      // Fetch only user's calls
      const { data } = await supabase
        .from('calls')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(50);

      calls = data || [];
    }
  }

  // Create member name map for rep names
  const memberNameMap = new Map<string, string>();
  members.forEach((m) => {
    memberNameMap.set(m.userId, m.user?.fullName || m.user?.email || 'Unknown');
  });

  // Transform calls
  const transformedCalls: Call[] = calls.map((dbCall) => {
    const repName = memberNameMap.get(dbCall.user_id);
    return transformDbCall(dbCall, repName);
  });

  // Calculate metrics from real data
  const analyzedCalls = calls.filter((c) => c.status === 'analyzed' && c.score != null);
  const totalCalls = calls.length;
  const avgScore = analyzedCalls.length > 0
    ? Math.round(analyzedCalls.reduce((sum, c) => sum + (c.score || 0), 0) / analyzedCalls.length)
    : 0;
  const avgTalkRatio = analyzedCalls.length > 0
    ? Math.round(analyzedCalls.reduce((sum, c) => sum + (c.metrics?.talkRatio || 50), 0) / analyzedCalls.length)
    : 50;

  // Calculate score trend (compare last 15 days vs previous 15 days)
  const now = new Date();
  const fifteenDaysAgo = new Date(now.getTime() - 15 * 24 * 60 * 60 * 1000);
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  const recentCalls = analyzedCalls.filter((c) => new Date(c.date) >= fifteenDaysAgo);
  const previousCalls = analyzedCalls.filter(
    (c) => new Date(c.date) >= thirtyDaysAgo && new Date(c.date) < fifteenDaysAgo
  );

  const recentAvg = recentCalls.length > 0
    ? recentCalls.reduce((sum, c) => sum + (c.score || 0), 0) / recentCalls.length
    : 0;
  const previousAvg = previousCalls.length > 0
    ? previousCalls.reduce((sum, c) => sum + (c.score || 0), 0) / previousCalls.length
    : 0;
  const scoreTrend = previousAvg > 0 ? Math.round(((recentAvg - previousAvg) / previousAvg) * 100) : 0;

  // Prepare score trend chart data (last 7 days)
  const scoreTrendData: { date: string; score: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
    const dayStart = new Date(date);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(date);
    dayEnd.setHours(23, 59, 59, 999);

    const dayCalls = analyzedCalls.filter((c) => {
      const callDate = new Date(c.date);
      return callDate >= dayStart && callDate <= dayEnd;
    });

    const dayAvg = dayCalls.length > 0
      ? Math.round(dayCalls.reduce((sum, c) => sum + (c.score || 0), 0) / dayCalls.length)
      : 0;

    // Use ISO string so the chart can parse it
    scoreTrendData.push({ date: date.toISOString(), score: dayAvg });
  }

  // Prepare top performers data (only if admin with team)
  const performers: { id: string; name: string; avgScore: number; avatar: string | null; trend?: string }[] = [];
  if (organization && isAdmin && members.length > 0) {
    members.forEach((member) => {
      const memberCalls = analyzedCalls.filter((c) => c.user_id === member.userId);
      if (memberCalls.length > 0) {
        const memberAvg = Math.round(
          memberCalls.reduce((sum, c) => sum + (c.score || 0), 0) / memberCalls.length
        );
        performers.push({
          id: member.userId,
          name: member.user?.fullName || member.user?.email || 'Unknown',
          avgScore: memberAvg,
          avatar: member.user?.avatarUrl || null,
        });
      }
    });
    // Sort by score descending
    performers.sort((a, b) => b.avgScore - a.avgScore);
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 mt-1">
            {organization && isAdmin
              ? `Welcome back! Here's ${organization.name}'s performance overview.`
              : "Welcome back! Here's your performance overview."}
          </p>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Avg Score"
          value={avgScore || '--'}
          trend={scoreTrend !== 0 ? { value: scoreTrend, label: 'vs last period' } : undefined}
          icon={Target}
        />
        <MetricCard
          title="Total Calls"
          value={totalCalls}
          subtitle={organization && isAdmin ? 'Team Total' : 'Your Calls'}
          icon={Phone}
        />
        <MetricCard
          title="Talk Ratio"
          value={`${avgTalkRatio}%`}
          subtitle={organization && isAdmin ? 'Team Average' : 'Your Average'}
          icon={MessageSquare}
        />
        <MetricCard
          title="Analyzed"
          value={analyzedCalls.length}
          subtitle="Calls Processed"
          icon={GraduationCap}
        />
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <ScoreTrendChart data={scoreTrendData} />
        </div>
        {performers.length > 0 ? (
          <TopPerformersList performers={performers} />
        ) : (
          <div className="bg-white rounded-xl border border-gray-100 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Performers</h3>
            <p className="text-sm text-gray-500 text-center py-8">
              {organization ? 'Team members need analyzed calls to appear here.' : 'Create a team to see top performers.'}
            </p>
          </div>
        )}
      </div>

      {/* Recent Calls */}
      <RecentCallsList calls={transformedCalls.slice(0, 5)} />
    </div>
  );
}
