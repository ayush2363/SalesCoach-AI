'use client';

import { useState, useMemo, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CallCard, CallsFilters, UploadCallDialog } from '@/components/calls';
import { Phone, TrendingUp, Loader2, Users, User } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { CallFilters, TeamMember } from '@/components/calls/CallsFilters';
import type { Call } from '@/types';

export default function CallsPage() {
  const [calls, setCalls] = useState<Call[]>([]);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isTeamView, setIsTeamView] = useState(true); // Default to team view
  const [hasTeamAccess, setHasTeamAccess] = useState(false);

  const [filters, setFilters] = useState<CallFilters>({
    repId: 'all',
    dateRange: 'all',
    scoreRange: 'all',
    search: '',
  });

  // Check if user has team access on initial load
  useEffect(() => {
    async function checkTeamAccess() {
      try {
        const response = await fetch('/api/calls?team=true');
        const result = await response.json();
        if (result.success) {
          if (result.currentUserId) {
            setCurrentUserId(result.currentUserId);
          }
          if (result.members && result.members.length > 0) {
            setTeamMembers(result.members);
            setHasTeamAccess(true);
          } else {
            // No team access, switch to personal view
            setIsTeamView(false);
          }
        }
      } catch {
        // Ignore errors - just means no team access
        setIsTeamView(false);
      }
    }
    checkTeamAccess();
  }, []);

  // Fetch calls from API
  useEffect(() => {
    async function fetchCalls() {
      try {
        setLoading(true);
        const url = isTeamView ? '/api/calls?team=true' : '/api/calls';
        const response = await fetch(url);
        const result = await response.json();

        if (result.success) {
          // Update currentUserId from response
          if (result.currentUserId) {
            setCurrentUserId(result.currentUserId);
          }

          // Transform DB format to app format
          const transformedCalls: Call[] = result.data.map((dbCall: any) => {
            // Find rep name from team members if available
            const member = teamMembers.find((m: TeamMember) => m.id === dbCall.user_id);
            const repName = member?.name || dbCall.rep_name || 'Unknown';

            return {
              id: dbCall.id,
              userId: dbCall.user_id,
              title: dbCall.title,
              prospect: {
                name: dbCall.prospect_name || 'Unknown',
                company: dbCall.prospect_company || 'Unknown',
                role: dbCall.prospect_role,
              },
              repName,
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
          });

          setCalls(transformedCalls);
        } else {
          setError(result.error?.message || 'Failed to fetch calls');
        }
      } catch (err) {
        setError('Failed to fetch calls');
      } finally {
        setLoading(false);
      }
    }

    fetchCalls();
  }, [isTeamView, teamMembers]);

  const filteredCalls = useMemo(() => {
    return calls.filter((call) => {
      // Rep filter (for team view)
      if (filters.repId !== 'all' && call.userId !== filters.repId) {
        return false;
      }

      // Search filter
      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        const matchesSearch =
          call.title.toLowerCase().includes(searchLower) ||
          call.prospect.name.toLowerCase().includes(searchLower) ||
          call.prospect.company.toLowerCase().includes(searchLower) ||
          call.repName.toLowerCase().includes(searchLower);
        if (!matchesSearch) return false;
      }

      // Date range filter
      if (filters.dateRange !== 'all') {
        const callDate = new Date(call.date);
        const now = new Date();
        const daysDiff = Math.floor((now.getTime() - callDate.getTime()) / (1000 * 60 * 60 * 24));

        switch (filters.dateRange) {
          case 'today':
            if (daysDiff > 0) return false;
            break;
          case '7d':
            if (daysDiff > 7) return false;
            break;
          case '30d':
            if (daysDiff > 30) return false;
            break;
          case '90d':
            if (daysDiff > 90) return false;
            break;
        }
      }

      // Score range filter
      if (filters.scoreRange !== 'all') {
        switch (filters.scoreRange) {
          case 'excellent':
            if (call.score < 80) return false;
            break;
          case 'good':
            if (call.score < 60 || call.score >= 80) return false;
            break;
          case 'fair':
            if (call.score < 40 || call.score >= 60) return false;
            break;
          case 'poor':
            if (call.score >= 40) return false;
            break;
        }
      }

      return true;
    });
  }, [calls, filters]);

  // Calculate stats
  const analyzedCalls = filteredCalls.filter(c => c.status === 'analyzed');
  const avgScore = analyzedCalls.length > 0
    ? Math.round(analyzedCalls.reduce((sum, c) => sum + c.score, 0) / analyzedCalls.length)
    : 0;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-500">Loading calls...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Calls</h1>
            <p className="text-gray-500 mt-1">View and analyze your sales call recordings</p>
          </div>
          <UploadCallDialog />
        </div>
        <Card className="border-red-200 bg-red-50">
          <CardContent className="p-6 text-center">
            <p className="text-red-600">{error}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Calls</h1>
          <p className="text-gray-500 mt-1">
            {isTeamView ? 'View and analyze your team\'s sales calls' : 'View and analyze your sales call recordings'}
          </p>
        </div>
        <div className="flex items-center gap-3">
          {/* View Toggle - only show if user has team access */}
          {hasTeamAccess && (
            <div className="inline-flex items-center rounded-lg border bg-white p-1">
              <button
                onClick={() => {
                  setIsTeamView(true);
                  setFilters({ ...filters, repId: 'all' });
                }}
                className={cn(
                  "inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium rounded-md transition-colors",
                  isTeamView
                    ? "bg-blue-600 text-white"
                    : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                )}
              >
                <Users className="h-4 w-4" />
                Team Calls
              </button>
              <button
                onClick={() => {
                  setIsTeamView(false);
                  setFilters({ ...filters, repId: 'all' });
                }}
                className={cn(
                  "inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium rounded-md transition-colors",
                  !isTeamView
                    ? "bg-blue-600 text-white"
                    : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                )}
              >
                <User className="h-4 w-4" />
                My Calls
              </button>
            </div>
          )}
          <UploadCallDialog />
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                <Phone className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Total Calls</p>
                <p className="text-2xl font-bold text-gray-900">{filteredCalls.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
                <TrendingUp className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Avg Score</p>
                <p className="text-2xl font-bold text-gray-900">{avgScore || '-'}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center">
                <span className="text-emerald-600 font-bold">80+</span>
              </div>
              <div>
                <p className="text-sm text-gray-500">Excellent</p>
                <p className="text-2xl font-bold text-gray-900">
                  {analyzedCalls.filter((c) => c.score >= 80).length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-yellow-100 flex items-center justify-center">
                <span className="text-yellow-600 font-bold">&lt;60</span>
              </div>
              <div>
                <p className="text-sm text-gray-500">Needs Work</p>
                <p className="text-2xl font-bold text-gray-900">
                  {analyzedCalls.filter((c) => c.score < 60 && c.score > 0).length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <CallsFilters
        filters={filters}
        onFilterChange={setFilters}
        teamMembers={teamMembers}
        showRepFilter={isTeamView && teamMembers.length > 0}
      />

      {/* Calls List */}
      {filteredCalls.length > 0 ? (
        <div className="grid gap-4">
          {filteredCalls.map((call) => (
            <CallCard key={call.id} call={call} currentUserId={currentUserId || undefined} />
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="p-12 text-center">
            <Phone className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Calls Found</h3>
            <p className="text-gray-500 max-w-md mx-auto">
              {calls.length === 0
                ? 'Get started by uploading your first call transcript for AI-powered analysis.'
                : 'No calls match your current filters. Try adjusting your filters.'}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
