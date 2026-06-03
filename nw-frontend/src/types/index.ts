// Mirrors backend src/types/index.ts — keep in sync

export type UserRole =
  | 'SUPER_ADMIN'
  | 'OPS'
  | 'PARTY_ADMIN'
  | 'CANDIDATE'
  | 'CAMPAIGN_MANAGER'
  | 'FIELD_AGENT'
  | 'VIEWER';

export type TenantType = 'PARTY' | 'CANDIDATE' | 'INSTITUTION';

export type ElectionType =
  | 'GRAM_PANCHAYAT'
  | 'BLOCK_PANCHAYAT'
  | 'ZILA_PARISHAD'
  | 'MUNICIPAL'
  | 'VIDHAN_SABHA'
  | 'LOK_SABHA'
  | 'INSTITUTIONAL';

export type PlanTier = 'PLAN_1' | 'PLAN_2' | 'PLAN_3' | 'PLAN_4' | 'PLAN_5';
export type SubscriptionStatus = 'TRIALING' | 'ACTIVE' | 'PAST_DUE' | 'CANCELLED';

export type PublishChannel =
  | 'FACEBOOK'
  | 'INSTAGRAM'
  | 'YOUTUBE'
  | 'WHATSAPP'
  | 'TELEGRAM'
  | 'TWITTER'
  | 'KOO'
  | 'SHARECHAT'
  | 'LINKEDIN'
  | 'SMS'
  | 'ROBOCALL'
  | 'EMAIL'
  | 'GOOGLE_BUSINESS'
  | 'FIREBASE_PUSH'
  | 'QR_CAMPAIGN';

export type PublishStatus = 'DRAFT' | 'SCHEDULED' | 'PUBLISHING' | 'PUBLISHED' | 'FAILED';
export type ContentType = 'TEXT' | 'IMAGE' | 'VIDEO' | 'AUDIO' | 'DOCUMENT';
export type CampaignStatus = 'PLANNING' | 'ACTIVE' | 'PAUSED' | 'COMPLETED' | 'ARCHIVED';
export type CalendarEventType = 'MILESTONE' | 'RALLY' | 'DOOR_TO_DOOR' | 'TASK' | 'SILENT_PERIOD' | 'POLLING_DAY';
export type NotificationType =
  | 'PUBLISH_SUCCESS'
  | 'PUBLISH_FAILED'
  | 'AI_CREDIT_LOW'
  | 'SUBSCRIPTION_EXPIRING'
  | 'AGENT_TASK_OVERDUE'
  | 'BOOTH_TURNOUT_ALERT'
  | 'KYC_VERIFIED'
  | 'KYC_REJECTED'
  | 'IMPORT_COMPLETE'
  | 'IMPORT_FAILED'
  | 'SYSTEM'
  | 'VOTER_CONSENT_PENDING';

// ── API Response wrappers ─────────────────────────────────────────────────────

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  code?: string;
  meta?: PaginationMeta;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

// ── Auth ──────────────────────────────────────────────────────────────────────

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  phone?: string;
  role: UserRole;
  candidateId: string;
  partyId?: string;
  avatarUrl?: string;
  kycStatus?: 'PENDING' | 'APPROVED' | 'REJECTED' | 'EXPIRED';
  constituency?: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken?: string | null;
  expiresIn: number;
}

export interface LoginRequest {
  email: string;
  password: string;
}

// ── Campaign ──────────────────────────────────────────────────────────────────

export interface Campaign {
  id: string;
  candidateId: string;
  title: string;
  description?: string;
  status: CampaignStatus;
  startDate?: string;
  endDate?: string;
  budget?: number;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateCampaignDto {
  title: string;
  description?: string;
  startDate?: string;
  endDate?: string;
  budget?: number;
  tags?: string[];
}

export interface CalendarEvent {
  id: string;
  campaignId: string;
  type: CalendarEventType;
  title: string;
  description?: string;
  date: string;
  endDate?: string;
  venue?: string;
  crowdEstimate?: number;
  assignedUserIds?: string[];
  createdAt: string;
}

// ── Content ───────────────────────────────────────────────────────────────────

export interface Content {
  id: string;
  candidateId: string;
  campaignId?: string;
  type: ContentType;
  title?: string;
  body?: string;
  mediaUrls: string[];
  language: string;
  aiGenerated: boolean;
  createdAt: string;
}

// ── Publishing ────────────────────────────────────────────────────────────────

export interface PublishJob {
  id: string;
  contentId: string;
  channel: PublishChannel;
  status: PublishStatus;
  scheduledAt?: string;
  publishedAt?: string;
  errorMessage?: string;
}

// ── Agent / Voter ─────────────────────────────────────────────────────────────

export type AgentLevel = 'DISTRICT_INCHARGE' | 'AREA_COORDINATOR' | 'BOOTH_AGENT' | 'VOLUNTEER';
export type TaskType = 'DOOR_TO_DOOR' | 'VOTER_CONTACT' | 'BOOTH_DUTY' | 'MATERIAL_DISTRIBUTION' | 'SURVEY' | 'OTHER';
export type TaskStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED' | 'OVERDUE';

export interface Agent {
  id: string;
  candidateId: string;
  name: string;
  phone: string;
  email?: string;
  level: AgentLevel;
  zone?: string;
  boothNumbers: string[];
  supervisorId?: string;
  isActive: boolean;
  lastActiveAt?: string;
  createdAt: string;
}

export interface AgentTask {
  id: string;
  agentId: string;
  type: TaskType;
  title: string;
  description?: string;
  boothNumber?: string;
  status: TaskStatus;
  dueDate?: string;
  completedAt?: string;
  completionNote?: string;
  createdAt: string;
}

export interface SurveyResponse {
  id: string;
  voterId: string;
  agentId?: string;
  answers: Record<string, unknown>;
  notes?: string;
  recordedAt: string;
  voter?: { name: string; phone?: string };
  agent?: { name: string };
}

export interface Voter {
  id: string;
  name: string;
  phone?: string;
  epicId?: string;
  boothNumber?: string;
  isSupporter?: boolean;
  consentGiven: boolean;
}

export interface BroadcastList {
  id: string;
  name: string;
  description?: string;
  voterCount?: number;
  filters?: { boothNumbers?: string[]; agentIds?: string[]; tags?: string[] };
  createdAt: string;
}

// ── Subscription ──────────────────────────────────────────────────────────────

export interface Subscription {
  id: string;
  planTier: PlanTier;
  status: SubscriptionStatus;
  currentPeriodStart: string;
  currentPeriodEnd: string;
}

// ── Geo & Opportunity ─────────────────────────────────────────────────────────

export type GeoLevel = 'STATE' | 'DISTRICT' | 'CONSTITUENCY' | 'SECTOR' | 'BOOTH';
export type OppTier = 'HOT' | 'WARM' | 'COLD' | 'NEUTRAL';

export interface GeoNode {
  id: string;
  candidateId?: string;
  parentId?: string;
  level: GeoLevel;
  name: string;
  code?: string;
  boothNumber?: string;
  address?: string;
  estimatedVoters?: number;
  geoPolygon?: Record<string, unknown>;
  centroidLat?: number;
  centroidLng?: number;
  createdAt: string;
}

export interface OpportunityIndex {
  id: string;
  candidateId: string;
  geoNodeId: string;
  tier: OppTier;
  overallScore: number;
  voterDensityScore?: number;
  historicalMarginScore?: number;
  competitorStrengthScore?: number;
  agentCoverageScore?: number;
  supporterRateScore?: number;
  recommendation?: string;
  computedAt: string;
}

export interface Recommendation {
  id: string;
  geoNodeId: string;
  nodeName: string;
  tier: OppTier;
  scoreGap: number;
  suggestedAction: string;
  priority: 'PRIMARY' | 'SECONDARY' | 'EXPLORE';
}

export interface AreaWatch {
  id: string;
  candidateId: string;
  geoNodeIds: string[];
  priority: 'PRIMARY' | 'SECONDARY' | 'EXPLORE';
  createdAt: string;
  updatedAt: string;
}

export interface HeatmapTile {
  nodeId: string;
  name: string;
  level: GeoLevel;
  tier: OppTier;
  score: number;
  voterCount?: number;
  centroidLat: number;
  centroidLng: number;
  effortApplied?: number;
}

// ── UI State ──────────────────────────────────────────────────────────────────

export interface Toast {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
  duration?: number;
}
