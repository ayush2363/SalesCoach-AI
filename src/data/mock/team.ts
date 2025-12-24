import type { Rep, RepPerformance, ObjectionStat, TrendDataPoint, FocusArea } from '@/types';

// Mock team members
export const mockReps: Rep[] = [
  {
    id: 'rep-001',
    name: 'Sarah Johnson',
    email: 'sarah.johnson@company.com',
    avatar: null,
    role: 'rep',
    stats: {
      callCount: 45,
      averageScore: 82,
      talkRatio: 45,
      trend: '+5%',
    },
  },
  {
    id: 'rep-002',
    name: 'Mike Wilson',
    email: 'mike.wilson@company.com',
    avatar: null,
    role: 'rep',
    stats: {
      callCount: 38,
      averageScore: 78,
      talkRatio: 52,
      trend: '+2%',
    },
  },
  {
    id: 'rep-003',
    name: 'Alex Turner',
    email: 'alex.turner@company.com',
    avatar: null,
    role: 'rep',
    stats: {
      callCount: 52,
      averageScore: 71,
      talkRatio: 58,
      trend: '-3%',
    },
  },
  {
    id: 'rep-004',
    name: 'Jessica Lee',
    email: 'jessica.lee@company.com',
    avatar: null,
    role: 'rep',
    stats: {
      callCount: 41,
      averageScore: 85,
      talkRatio: 48,
      trend: '+8%',
    },
  },
  {
    id: 'rep-005',
    name: 'David Chen',
    email: 'david.chen@company.com',
    avatar: null,
    role: 'rep',
    stats: {
      callCount: 33,
      averageScore: 74,
      talkRatio: 55,
      trend: '+1%',
    },
  },
];

// Rep performance data
export const mockRepPerformance: RepPerformance[] = mockReps.map((rep) => ({
  rep,
  calls: rep.stats.callCount,
  avgScore: rep.stats.averageScore,
  talkRatio: rep.stats.talkRatio,
  trend: parseFloat(rep.stats.trend),
}));

// Common objections statistics
export const mockObjectionStats: ObjectionStat[] = [
  { type: 'pricing', label: 'Pricing', count: 45, percentage: 35 },
  { type: 'timeline', label: 'Timeline', count: 28, percentage: 22 },
  { type: 'competition', label: 'Competition', count: 22, percentage: 17 },
  { type: 'authority', label: 'Authority', count: 18, percentage: 14 },
  { type: 'need', label: 'Need', count: 15, percentage: 12 },
];

// Score trend over time
export const mockScoreTrend: TrendDataPoint[] = [
  { date: '2024-12-01', score: 72 },
  { date: '2024-12-03', score: 74 },
  { date: '2024-12-05', score: 71 },
  { date: '2024-12-07', score: 76 },
  { date: '2024-12-09', score: 75 },
  { date: '2024-12-11', score: 78 },
  { date: '2024-12-13', score: 77 },
  { date: '2024-12-15', score: 80 },
  { date: '2024-12-17', score: 79 },
  { date: '2024-12-19', score: 82 },
  { date: '2024-12-21', score: 81 },
  { date: '2024-12-23', score: 83 },
];

// Coaching focus areas
export const mockFocusAreas: FocusArea[] = [
  { area: 'Objection Handling', percentage: 32 },
  { area: 'Discovery Questions', percentage: 25 },
  { area: 'Talk Ratio', percentage: 18 },
  { area: 'Closing Techniques', percentage: 15 },
  { area: 'Rapport Building', percentage: 10 },
];

// Dashboard metrics
export const mockDashboardMetrics = {
  avgScore: 78,
  avgScoreTrend: 5,
  totalCalls: 127,
  avgTalkRatio: 48,
  coachingSessions: 24,
};

// Recent activity for dashboard
export const mockRecentActivity = [
  {
    id: 'act-1',
    type: 'call_analyzed',
    description: 'Discovery Call - TechCorp analyzed',
    user: 'Sarah Johnson',
    timestamp: '2024-12-23T14:30:00Z',
  },
  {
    id: 'act-2',
    type: 'score_improved',
    description: 'Mike Wilson improved score by 5%',
    user: 'Mike Wilson',
    timestamp: '2024-12-23T12:15:00Z',
  },
  {
    id: 'act-3',
    type: 'coaching_completed',
    description: 'Coaching session completed',
    user: 'Alex Turner',
    timestamp: '2024-12-23T10:00:00Z',
  },
  {
    id: 'act-4',
    type: 'call_analyzed',
    description: 'Product Demo - Innovate Inc analyzed',
    user: 'Sarah Johnson',
    timestamp: '2024-12-22T16:45:00Z',
  },
];
