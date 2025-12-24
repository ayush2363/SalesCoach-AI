// ============================================
// APPLICATION CONFIGURATION
// ============================================

export const config = {
  // App info
  app: {
    name: 'SalesCoach AI',
    description: 'AI-powered conversation intelligence for sales teams',
    url: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
  },

  // Feature flags
  features: {
    useMockData: process.env.USE_MOCK_DATA === 'true',
    useMockAI: process.env.USE_MOCK_AI === 'true',
    enableGoogleAuth: process.env.ENABLE_GOOGLE_AUTH === 'true',
  },

  // AI configuration
  ai: {
    provider: process.env.AI_PROVIDER || 'openai',
    openai: {
      model: process.env.OPENAI_MODEL || 'gpt-4o',
    },
    gemini: {
      model: process.env.GEMINI_MODEL || 'gemini-1.5-pro',
    },
    temperature: 0.3,
    maxTokens: 4000,
  },

  // Scoring thresholds
  scoring: {
    excellent: 80,
    good: 60,
    fair: 40,
    talkRatioIdeal: { min: 40, max: 60 },
  },

  // Pagination
  pagination: {
    defaultPageSize: 10,
    maxPageSize: 50,
  },

  // Date ranges for analytics
  dateRanges: [
    { value: '7d', label: 'Last 7 days', days: 7 },
    { value: '30d', label: 'Last 30 days', days: 30 },
    { value: '90d', label: 'Last 90 days', days: 90 },
    { value: 'all', label: 'All time', days: null },
  ],

  // Navigation items
  navigation: {
    main: [
      { label: 'Dashboard', href: '/dashboard' },
      { label: 'Calls', href: '/dashboard/calls' },
      { label: 'Team', href: '/dashboard/team' },
    ],
    landing: [
      { label: 'Features', href: '#features' },
      { label: 'How it Works', href: '#how-it-works' },
      { label: 'Pricing', href: '#pricing' },
    ],
  },
} as const;

// Scoring category weights
export const SCORE_WEIGHTS = {
  discovery: 0.25,
  talkRatio: 0.20,
  objectionHandling: 0.20,
  nextSteps: 0.15,
  rapport: 0.10,
  technicalAccuracy: 0.10,
} as const;

// Objection types with labels
export const OBJECTION_TYPES = [
  { value: 'pricing', label: 'Pricing', icon: 'DollarSign' },
  { value: 'timeline', label: 'Timeline', icon: 'Clock' },
  { value: 'competition', label: 'Competition', icon: 'Users' },
  { value: 'authority', label: 'Authority', icon: 'Shield' },
  { value: 'need', label: 'Need', icon: 'HelpCircle' },
  { value: 'other', label: 'Other', icon: 'MessageSquare' },
] as const;

// Handling status options
export const HANDLING_STATUS = {
  well: { label: 'Well Handled', color: 'green' },
  partially: { label: 'Partially Addressed', color: 'yellow' },
  poorly: { label: 'Poorly Handled', color: 'red' },
  not_addressed: { label: 'Not Addressed', color: 'red' },
} as const;

export type Config = typeof config;
