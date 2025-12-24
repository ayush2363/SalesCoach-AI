// ============================================
// SALESCOACH AI - TYPE DEFINITIONS
// ============================================

// ============ USER & AUTH TYPES ============
export interface User {
  id: string;
  email: string;
  fullName: string | null;
  companyName: string | null;
  avatarUrl: string | null;
  role: UserRole;
  organizationId: string | null;
  createdAt: string;
  updatedAt: string;
}

export type UserRole = 'manager' | 'rep' | 'admin';

// ============ CALL TYPES ============
export interface Call {
  id: string;
  userId: string;
  title: string;
  prospect: Prospect;
  repName: string;
  date: string;
  duration: number;
  transcriptText: string; // Raw transcript text
  audioUrl?: string;
  summary: string;
  score: number;
  scoreBreakdown: ScoreBreakdown;
  metrics: CallMetrics;
  objections: Objection[];
  coachingTips: CoachingFeedback;
  tags: string[];
  status: CallStatus;
  errorMessage?: string;
  createdAt: string;
  updatedAt: string;
}

export type CallStatus = 'pending' | 'processing' | 'analyzed' | 'error';

export interface Prospect {
  name: string;
  company: string;
  role?: string;
}

// ============ METRICS TYPES ============
export interface CallMetrics {
  talkRatio: number;
  questionCount: number;
  longestMonologue: number;
  fillerWordCount: number;
  sentiment: Sentiment;
  engagementScore: number;
}

export type Sentiment = 'positive' | 'neutral' | 'negative';

// ============ SCORING TYPES ============
export interface ScoreBreakdown {
  overall: number;
  categories: ScoreCategories;
}

export interface ScoreCategories {
  discovery: CategoryScore;
  talkRatio: TalkRatioScore;
  objectionHandling: CategoryScore;
  nextSteps: NextStepsScore;
  rapport: CategoryScore;
  technicalAccuracy: CategoryScore;
}

export interface CategoryScore {
  score: number;
  weight: number;
  reasoning: string;
}

export interface TalkRatioScore extends CategoryScore {
  actual: number;
  ideal: [number, number];
}

export interface NextStepsScore extends CategoryScore {
  hasNextStep: boolean;
  commitmentStrength: CommitmentStrength;
}

export type CommitmentStrength = 'weak' | 'moderate' | 'strong';

// ============ OBJECTION TYPES ============
export interface Objection {
  id: string;
  text: string;
  type: ObjectionType;
  timestamp?: number;
  addressed: boolean;
  handling: ObjectionHandling;
  repResponse?: string;
}

export type ObjectionType =
  | 'pricing'
  | 'timeline'
  | 'timing'    // AI variant
  | 'competition'
  | 'authority'
  | 'need'
  | 'trust'     // AI variant
  | 'other';

export type ObjectionHandling =
  | 'well'
  | 'partially'
  | 'partial'  // AI variant
  | 'poorly'
  | 'poor'     // AI variant
  | 'not_addressed';

// ============ COACHING TYPES ============
export interface CoachingFeedback {
  summary: string;
  strengths: CoachingStrength[];
  improvements: CoachingImprovement[];
  actionItems: ActionItem[];
}

export interface CoachingStrength {
  title: string;
  description: string;
  timestamp?: number;
  quote?: string;
}

export interface CoachingImprovement {
  title: string;
  description: string;
  priority: Priority;
  timestamp?: number;
  quote?: string;
  suggestion: string;
}

export interface ActionItem {
  task: string;
  type: ActionItemType;
  resource?: string;
}

export type Priority = 'high' | 'medium' | 'low';
export type ActionItemType = 'practice' | 'review' | 'study';

// ============ REP TYPES ============
export interface Rep {
  id: string;
  name: string;
  email: string;
  avatar: string | null;
  role: UserRole;
  stats: RepStats;
}

export interface RepStats {
  callCount: number;
  averageScore: number;
  talkRatio: number;
  trend: string;
}

// ============ ANALYTICS TYPES ============
export interface DashboardMetrics {
  avgScore: number;
  avgScoreTrend: number;
  totalCalls: number;
  avgTalkRatio: number;
  coachingSessions: number;
}

export interface TeamAnalytics {
  reps: RepPerformance[];
  commonObjections: ObjectionStat[];
  scoreTrend: TrendDataPoint[];
  coachingFocusAreas: FocusArea[];
}

export interface RepPerformance {
  rep: Rep;
  calls: number;
  avgScore: number;
  talkRatio: number;
  trend: number;
}

export interface ObjectionStat {
  type: ObjectionType;
  label: string;
  count: number;
  percentage: number;
}

export interface TrendDataPoint {
  date: string;
  score: number;
}

export interface FocusArea {
  area: string;
  percentage: number;
}

// ============ API RESPONSE TYPES ============
export interface ApiResponse<T> {
  success: true;
  data: T;
}

export interface ApiError {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export type ApiResult<T> = ApiResponse<T> | ApiError;

export interface PaginatedResponse<T> {
  success: true;
  data: T[];
  pagination: Pagination;
}

export interface Pagination {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

// ============ FORM TYPES ============
export interface SignupFormData {
  email: string;
  password: string;
  confirmPassword: string;
  fullName?: string;
}

export interface LoginFormData {
  email: string;
  password: string;
}

export interface UploadCallFormData {
  title: string;
  prospectName?: string;
  prospectCompany?: string;
  transcript: string;
}

// ============ UI TYPES ============
export interface NavItem {
  label: string;
  href: string;
  icon?: React.ComponentType<{ className?: string }>;
}

export interface SelectOption {
  value: string;
  label: string;
}

// ============ DATABASE TYPES (Supabase) ============
export interface DbCall {
  id: string;
  user_id: string;
  title: string;
  prospect_name: string | null;
  prospect_company: string | null;
  prospect_role: string | null;
  rep_name: string | null;
  date: string;
  duration: number;
  transcript_text: string | null; // Raw transcript text
  audio_url: string | null;
  summary: string | null;
  score: number | null;
  score_breakdown: ScoreBreakdown | null;
  metrics: CallMetrics | null;
  objections: Objection[] | null;
  coaching_tips: CoachingFeedback | null;
  tags: string[] | null;
  status: CallStatus;
  error_message: string | null;
  created_at: string;
  updated_at: string;
}

export interface DbProfile {
  id: string;
  email: string;
  full_name: string | null;
  company_name: string | null;
  avatar_url: string | null;
  role: UserRole;
  organization_id: string | null;
  created_at: string;
  updated_at: string;
}

// ============ ORGANIZATION TYPES ============

export type OrganizationRole = 'owner' | 'admin' | 'member';

export interface Organization {
  id: string;
  name: string;
  slug: string;
  logoUrl: string | null;
  settings: OrganizationSettings;
  createdAt: string;
  updatedAt: string;
}

export interface OrganizationSettings {
  allowMemberInvites?: boolean;
  defaultMemberRole?: 'admin' | 'member';
  [key: string]: unknown;
}

export interface OrganizationMember {
  id: string;
  organizationId: string;
  userId: string;
  role: OrganizationRole;
  invitedBy: string | null;
  invitedAt: string | null;
  joinedAt: string;
  createdAt: string;
  updatedAt: string;
  // Joined data from profiles
  user?: {
    id: string;
    email: string;
    fullName: string | null;
    avatarUrl: string | null;
  };
}

export interface OrganizationInvitation {
  id: string;
  organizationId: string;
  email: string;
  role: 'admin' | 'member';
  token: string;
  invitedBy: string;
  expiresAt: string;
  acceptedAt: string | null;
  createdAt: string;
}

// ============ ORGANIZATION DATABASE TYPES ============

export interface DbOrganization {
  id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  settings: OrganizationSettings;
  created_at: string;
  updated_at: string;
}

export interface DbOrganizationMember {
  id: string;
  organization_id: string;
  user_id: string;
  role: OrganizationRole;
  invited_by: string | null;
  invited_at: string | null;
  joined_at: string;
  created_at: string;
  updated_at: string;
}

export interface DbOrganizationInvitation {
  id: string;
  organization_id: string;
  email: string;
  role: 'admin' | 'member';
  token: string;
  invited_by: string;
  expires_at: string;
  accepted_at: string | null;
  created_at: string;
}

// ============ USER WITH ORGANIZATION CONTEXT ============

export interface UserWithOrganization extends User {
  organizationId: string | null;
  organization: Organization | null;
  organizationRole: OrganizationRole | null;
}

// ============ ORGANIZATION FORM TYPES ============

export interface CreateOrganizationFormData {
  name: string;
  slug?: string;
}

export interface InviteMemberFormData {
  email: string;
  role: 'admin' | 'member';
}

export interface UpdateMemberRoleFormData {
  memberId: string;
  role: 'admin' | 'member';
}
