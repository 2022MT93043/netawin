import type { UserRole, ElectionType, PlanTier } from '@prisma/client';

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number; // seconds
}

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  phone: string | null;
  avatarUrl: string | null;
  designation: string | null;
  twoFactorEnabled: boolean;
  candidateId: string;
  partyId: string | null;
  isActive: boolean;
  lastLoginAt: Date | null;
}

export interface CandidateProfile {
  id: string;
  name: string;
  slug: string;
  electionType: ElectionType;
  constituency: string;
  state: string;
  district: string | null;
  photoUrl: string | null;
  primaryColor: string | null;
  kycVerified: boolean;
}

export interface AuthResponse {
  tokens: AuthTokens;
  user: UserProfile;
  candidate: CandidateProfile;
}

export interface RegisterInitiateDto {
  email: string;
  fullName: string;
  phone?: string;
  planTier: PlanTier;
  electionType: ElectionType;
  constituency: string;
  state: string;
  district?: string;
}

export interface RegisterCompleteDto extends RegisterInitiateDto {
  password: string;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}

export interface RazorpayOrderResponse {
  orderId: string;
  amount: number; // paise
  currency: string;
  keyId: string;
  planTier: PlanTier;
  expiresAt: string; // ISO
}

// Plan → price in paise
export const PLAN_PRICES: Record<PlanTier, number> = {
  PLAN_5: 29900,
  PLAN_1: 49900,
  PLAN_2: 149900,
  PLAN_3: 499900,
  PLAN_4: 1499900,
  PROFILE_BUILDER: 79900,
  DORMANT: 9900,
};
