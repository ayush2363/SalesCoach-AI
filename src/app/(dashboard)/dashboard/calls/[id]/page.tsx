import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  CallDetailHeader,
  CallOverviewTab,
  TranscriptTab,
  CoachingTab,
  ObjectionsTab,
  AnalysisStatus,
} from '@/components/calls';
import {
  FileText,
  MessageSquare,
  Lightbulb,
  ShieldAlert,
} from 'lucide-react';
import { getUserOrganization, getOrganizationMembers } from '@/lib/organization/get-user-organization';
import type { Call } from '@/types';

interface CallDetailPageProps {
  params: Promise<{ id: string }>;
}

// Transform database call to app format
function transformDbCall(dbCall: any): Call {
  return {
    id: dbCall.id,
    userId: dbCall.user_id,
    title: dbCall.title,
    prospect: {
      name: dbCall.prospect_name || 'Unknown',
      company: dbCall.prospect_company || 'Unknown',
      role: dbCall.prospect_role,
    },
    repName: dbCall.rep_name || 'You',
    date: dbCall.date,
    duration: dbCall.duration || 0,
    transcriptText: dbCall.transcript_text || '',
    audioUrl: dbCall.audio_url,
    summary: dbCall.summary || 'Analysis pending...',
    score: dbCall.score || 0,
    scoreBreakdown: dbCall.score_breakdown || {
      overall: 0,
      categories: {
        discovery: { score: 0, weight: 0.25, reasoning: 'Pending analysis' },
        talkRatio: { score: 0, weight: 0.20, reasoning: 'Pending analysis', actual: 50, ideal: [40, 60] },
        objectionHandling: { score: 0, weight: 0.20, reasoning: 'Pending analysis' },
        nextSteps: { score: 0, weight: 0.15, reasoning: 'Pending analysis', hasNextStep: false, commitmentStrength: 'weak' },
        rapport: { score: 0, weight: 0.10, reasoning: 'Pending analysis' },
        technicalAccuracy: { score: 0, weight: 0.10, reasoning: 'Pending analysis' },
      },
    },
    metrics: dbCall.metrics || {
      talkRatio: 50,
      questionCount: 0,
      longestMonologue: 0,
      fillerWordCount: 0,
      sentiment: 'neutral',
      engagementScore: 50,
    },
    objections: dbCall.objections || [],
    coachingTips: dbCall.coaching_tips || {
      summary: 'Pending analysis...',
      strengths: [],
      improvements: [],
      actionItems: [],
    },
    tags: dbCall.tags || [],
    status: dbCall.status,
    errorMessage: dbCall.error_message,
    createdAt: dbCall.created_at,
    updatedAt: dbCall.updated_at,
  };
}

export default async function CallDetailPage({ params }: CallDetailPageProps) {
  const { id } = await params;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    notFound();
  }

  // Check organization membership for team access
  const { organization, role } = await getUserOrganization();
  const isAdmin = role === 'owner' || role === 'admin';

  let dbCall = null;
  let error = null;

  if (organization && isAdmin) {
    // Admin can view any team member's call
    const members = await getOrganizationMembers(organization.id);
    const memberIds = members.map((m) => m.userId);

    const result = await supabase
      .from('calls')
      .select('*')
      .eq('id', id)
      .in('user_id', memberIds)
      .single();

    dbCall = result.data;
    error = result.error;
  } else {
    // Regular user can only view their own calls
    const result = await supabase
      .from('calls')
      .select('*')
      .eq('id', id)
      .eq('user_id', user.id)
      .single();

    dbCall = result.data;
    error = result.error;
  }

  if (error || !dbCall) {
    notFound();
  }

  const call = transformDbCall(dbCall);
  const isOwnCall = dbCall.user_id === user.id;
  const isAnalyzed = call.status === 'analyzed';

  return (
    <div className="space-y-6">
      {/* Header */}
      <CallDetailHeader call={call} />

      {/* Analysis Status (shows for pending/processing/error) */}
      <AnalysisStatus
        callId={call.id}
        status={call.status as 'pending' | 'processing' | 'analyzed' | 'error'}
        errorMessage={call.errorMessage}
      />

      {/* Tabs */}
      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="w-full justify-start bg-white border rounded-lg p-1 h-auto flex-wrap gap-1">
          <TabsTrigger
            value="overview"
            className="flex items-center gap-2 data-[state=active]:bg-blue-50 data-[state=active]:text-blue-700"
          >
            <FileText className="h-4 w-4" />
            <span>Overview</span>
          </TabsTrigger>
          <TabsTrigger
            value="transcript"
            className="flex items-center gap-2 data-[state=active]:bg-blue-50 data-[state=active]:text-blue-700"
          >
            <MessageSquare className="h-4 w-4" />
            <span>Transcript</span>
          </TabsTrigger>
          <TabsTrigger
            value="coaching"
            className="flex items-center gap-2 data-[state=active]:bg-blue-50 data-[state=active]:text-blue-700"
            disabled={!isAnalyzed}
          >
            <Lightbulb className="h-4 w-4" />
            <span>Coaching</span>
          </TabsTrigger>
          <TabsTrigger
            value="objections"
            className="flex items-center gap-2 data-[state=active]:bg-blue-50 data-[state=active]:text-blue-700"
            disabled={!isAnalyzed}
          >
            <ShieldAlert className="h-4 w-4" />
            <span>Objections</span>
            {call.objections.length > 0 && (
              <span className="text-xs bg-gray-100 px-1.5 py-0.5 rounded-full">
                {call.objections.length}
              </span>
            )}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-6">
          <CallOverviewTab call={call} />
        </TabsContent>

        <TabsContent value="transcript" className="mt-6">
          <TranscriptTab transcriptText={call.transcriptText} />
        </TabsContent>

        <TabsContent value="coaching" className="mt-6">
          <CoachingTab coaching={call.coachingTips} />
        </TabsContent>

        <TabsContent value="objections" className="mt-6">
          <ObjectionsTab objections={call.objections} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
