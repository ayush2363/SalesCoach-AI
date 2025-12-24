import type { Call, ScoreBreakdown, CallMetrics, Objection, CoachingFeedback } from '@/types';

// Sample transcript text
const sampleTranscriptText = `Sarah Johnson: Hi John, thanks for taking my call today. I'm Sarah from SalesCoach AI. How are you doing?

John Smith: I'm doing well, thanks. I have about 30 minutes, so let's make the most of it.

Sarah Johnson: Absolutely. Before we dive in, I'd love to understand more about your current sales process. What does your team's typical workflow look like?

John Smith: Well, we have about 15 sales reps making around 50 calls a day each. The challenge is that we don't have great visibility into what's working and what isn't. Our managers spend a lot of time listening to random call recordings.

Sarah Johnson: That's a common pain point we hear. So if I understand correctly, you're looking for a way to get more systematic insights from your calls without having managers manually review each one?

John Smith: Exactly. We need to scale our coaching efforts. Right now it's just not sustainable.`;

// Sample score breakdown
const sampleScoreBreakdown: ScoreBreakdown = {
  overall: 82,
  categories: {
    discovery: {
      score: 85,
      weight: 0.25,
      reasoning: 'Asked excellent discovery questions to understand customer needs.',
    },
    talkRatio: {
      score: 78,
      weight: 0.20,
      reasoning: 'Good balance between talking and listening.',
      actual: 45,
      ideal: [40, 60],
    },
    objectionHandling: {
      score: 80,
      weight: 0.20,
      reasoning: 'Addressed pricing concern effectively with value-based response.',
    },
    nextSteps: {
      score: 90,
      weight: 0.15,
      reasoning: 'Clear next steps established with specific date and time.',
      hasNextStep: true,
      commitmentStrength: 'strong',
    },
    rapport: {
      score: 75,
      weight: 0.10,
      reasoning: 'Good rapport building, could improve personalization.',
    },
    technicalAccuracy: {
      score: 88,
      weight: 0.10,
      reasoning: 'Accurate product knowledge demonstrated throughout.',
    },
  },
};

// Sample metrics
const sampleMetrics: CallMetrics = {
  talkRatio: 45,
  questionCount: 8,
  longestMonologue: 45,
  fillerWordCount: 3,
  sentiment: 'positive',
  engagementScore: 82,
};

// Sample objections
const sampleObjections: Objection[] = [
  {
    id: 'obj-1',
    text: "The pricing seems a bit high compared to other solutions we've looked at.",
    type: 'pricing',
    timestamp: 245,
    addressed: true,
    handling: 'well',
    repResponse: 'I understand the investment is significant. Let me break down the ROI you can expect based on similar companies...',
  },
  {
    id: 'obj-2',
    text: "We're not sure we can implement this before Q2.",
    type: 'timeline',
    timestamp: 380,
    addressed: true,
    handling: 'partially',
    repResponse: 'Our implementation team can work with your timeline. Most customers are up and running within 2 weeks.',
  },
];

// Sample coaching feedback
const sampleCoaching: CoachingFeedback = {
  summary: 'Strong discovery call with excellent question flow. Minor improvements needed in addressing timeline objections.',
  strengths: [
    {
      title: 'Discovery Questions',
      description: 'Asked probing questions that uncovered real pain points around scaling coaching efforts.',
      timestamp: 26,
      quote: "I'd love to understand more about your current sales process.",
    },
    {
      title: 'Active Listening',
      description: 'Demonstrated active listening by summarizing prospect statements accurately.',
      timestamp: 81,
    },
    {
      title: 'Clear Value Proposition',
      description: 'Connected product benefits directly to expressed pain points.',
    },
  ],
  improvements: [
    {
      title: 'Timeline Objection Handling',
      description: 'The timeline objection could have been handled more thoroughly with specific implementation milestones.',
      priority: 'medium',
      timestamp: 380,
      suggestion: 'Try offering a phased implementation approach for prospects with tight timelines.',
    },
    {
      title: 'Competitive Positioning',
      description: 'Missed opportunity to differentiate when prospect mentioned looking at other solutions.',
      priority: 'low',
      suggestion: 'Prepare 2-3 key differentiators for common competitors.',
    },
  ],
  actionItems: [
    {
      task: 'Practice the LACE method for handling timeline objections',
      type: 'practice',
      resource: 'Objection Handling Playbook - Chapter 4',
    },
    {
      task: 'Review competitive positioning deck',
      type: 'study',
      resource: 'Sales Enablement > Competitive Intel',
    },
  ],
};

// Mock calls data
export const mockCalls: Call[] = [
  {
    id: 'call-001',
    userId: 'user-001',
    title: 'Discovery Call - TechCorp Solutions',
    prospect: {
      name: 'John Smith',
      company: 'TechCorp Solutions',
      role: 'VP of Sales',
    },
    repName: 'Sarah Johnson',
    date: '2024-12-20T14:30:00Z',
    duration: 1845,
    transcriptText: sampleTranscriptText,
    summary: 'Productive discovery call with TechCorp. Identified key pain points around scaling coaching efforts. Pricing objection addressed effectively. Follow-up demo scheduled for next week.',
    score: 82,
    scoreBreakdown: sampleScoreBreakdown,
    metrics: sampleMetrics,
    objections: sampleObjections,
    coachingTips: sampleCoaching,
    tags: ['discovery', 'enterprise', 'qualified'],
    status: 'analyzed',
    createdAt: '2024-12-20T14:30:00Z',
    updatedAt: '2024-12-20T15:05:00Z',
  },
  {
    id: 'call-002',
    userId: 'user-001',
    title: 'Product Demo - Innovate Inc',
    prospect: {
      name: 'Emily Chen',
      company: 'Innovate Inc',
      role: 'Sales Director',
    },
    repName: 'Sarah Johnson',
    date: '2024-12-19T10:00:00Z',
    duration: 2400,
    transcriptText: sampleTranscriptText,
    summary: 'Demo call went well. Prospect showed strong interest in the analytics features. Need to address integration concerns in follow-up.',
    score: 75,
    scoreBreakdown: { ...sampleScoreBreakdown, overall: 75 },
    metrics: { ...sampleMetrics, talkRatio: 55 },
    objections: [
      {
        id: 'obj-3',
        text: 'How does this integrate with our existing CRM?',
        type: 'other',
        timestamp: 600,
        addressed: false,
        handling: 'partially',
      },
    ],
    coachingTips: sampleCoaching,
    tags: ['demo', 'mid-market'],
    status: 'analyzed',
    createdAt: '2024-12-19T10:00:00Z',
    updatedAt: '2024-12-19T10:45:00Z',
  },
  {
    id: 'call-003',
    userId: 'user-001',
    title: 'Follow-up Call - Global Systems',
    prospect: {
      name: 'Michael Brown',
      company: 'Global Systems',
      role: 'CRO',
    },
    repName: 'Mike Wilson',
    date: '2024-12-18T16:00:00Z',
    duration: 1200,
    transcriptText: sampleTranscriptText,
    summary: 'Brief follow-up to address remaining questions. Prospect ready to move forward with pilot program.',
    score: 91,
    scoreBreakdown: { ...sampleScoreBreakdown, overall: 91 },
    metrics: { ...sampleMetrics, talkRatio: 35 },
    objections: [],
    coachingTips: sampleCoaching,
    tags: ['follow-up', 'enterprise', 'closing'],
    status: 'analyzed',
    createdAt: '2024-12-18T16:00:00Z',
    updatedAt: '2024-12-18T16:25:00Z',
  },
  {
    id: 'call-004',
    userId: 'user-001',
    title: 'Cold Call - StartUp Labs',
    prospect: {
      name: 'Lisa Wang',
      company: 'StartUp Labs',
      role: 'Head of Sales',
    },
    repName: 'Alex Turner',
    date: '2024-12-17T11:30:00Z',
    duration: 480,
    transcriptText: sampleTranscriptText,
    summary: 'Cold call that converted to a discovery meeting. Prospect interested in improving new hire ramp time.',
    score: 68,
    scoreBreakdown: { ...sampleScoreBreakdown, overall: 68 },
    metrics: { ...sampleMetrics, talkRatio: 62 },
    objections: [
      {
        id: 'obj-4',
        text: "We're pretty happy with our current solution.",
        type: 'need',
        timestamp: 120,
        addressed: true,
        handling: 'well',
      },
    ],
    coachingTips: sampleCoaching,
    tags: ['cold-call', 'startup'],
    status: 'analyzed',
    createdAt: '2024-12-17T11:30:00Z',
    updatedAt: '2024-12-17T11:40:00Z',
  },
  {
    id: 'call-005',
    userId: 'user-001',
    title: 'Negotiation Call - Enterprise Co',
    prospect: {
      name: 'Robert Davis',
      company: 'Enterprise Co',
      role: 'VP Operations',
    },
    repName: 'Sarah Johnson',
    date: '2024-12-16T09:00:00Z',
    duration: 3600,
    transcriptText: sampleTranscriptText,
    summary: 'Final negotiation call. Agreed on terms for 3-year contract. Deal expected to close this week.',
    score: 88,
    scoreBreakdown: { ...sampleScoreBreakdown, overall: 88 },
    metrics: { ...sampleMetrics, talkRatio: 42 },
    objections: [
      {
        id: 'obj-5',
        text: 'Can we get better pricing for a multi-year commitment?',
        type: 'pricing',
        timestamp: 1800,
        addressed: true,
        handling: 'well',
      },
    ],
    coachingTips: sampleCoaching,
    tags: ['negotiation', 'enterprise', 'closing'],
    status: 'analyzed',
    createdAt: '2024-12-16T09:00:00Z',
    updatedAt: '2024-12-16T10:05:00Z',
  },
];

export function getCallById(id: string): Call | undefined {
  return mockCalls.find((call) => call.id === id);
}

export function getCallsByUserId(userId: string): Call[] {
  return mockCalls.filter((call) => call.userId === userId);
}
