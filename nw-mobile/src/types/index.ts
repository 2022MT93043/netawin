// Auth & User
export interface User {
  id: string;
  email: string;
  name?: string;
  phone?: string;
  role: UserRole;
  candidateId: string;
}

export enum UserRole {
  ADMIN = 'ADMIN',
  CANDIDATE = 'CANDIDATE',
  CAMPAIGN_MANAGER = 'CAMPAIGN_MANAGER',
  CONTENT_CREATOR = 'CONTENT_CREATOR',
  AGENT = 'AGENT',
}

export interface AuthTokens {
  accessToken: string;
  refreshToken?: string;
}

export interface AuthState {
  user: User | null;
  tokens: AuthTokens | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

// OTP
export interface OTPRequest {
  mobile: string;
}

export interface OTPVerify {
  mobile: string;
  otp: string;
}

// Content
export interface Content {
  id: string;
  campaignId: string;
  title: string;
  description?: string;
  status: 'DRAFT' | 'PENDING' | 'APPROVED' | 'REJECTED' | 'PUBLISHED';
  channels: string[];
  createdAt: string;
}

export interface ContentApproval {
  id: string;
  contentId: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  comment?: string;
}

// Voters
export interface Voter {
  id: string;
  name: string;
  phone?: string;
  epicId?: string;
  boothNumber?: string;
  address?: string;
  supportStatus: 'UNKNOWN' | 'SUPPORTER' | 'STRONG_SUPPORTER' | 'NEUTRAL' | 'OPPOSED';
  lastContactAt?: string;
}

// Agents
export interface Agent {
  id: string;
  name: string;
  email: string;
  phone: string;
  status: 'ACTIVE' | 'INACTIVE' | 'ON_LEAVE';
  lastLocationUpdate?: string;
  checkInCount?: number;
}

export interface AgentCheckIn {
  id: string;
  agentId: string;
  latitude: number;
  longitude: number;
  timestamp: string;
  address?: string;
}

// Campaign
export interface Campaign {
  id: string;
  title: string;
  description?: string;
  status: 'PLANNING' | 'ACTIVE' | 'PAUSED' | 'COMPLETED' | 'ARCHIVED';
  startDate?: string;
  endDate?: string;
  budget?: number;
}

// Dashboard/Analytics
export interface DashboardMetrics {
  totalReach: number;
  contentPublished: number;
  agentsActive: number;
  engagementRate: number;
}
