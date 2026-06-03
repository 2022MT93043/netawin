import type { UserRole, PlanTier } from '@prisma/client';
export type { UserRole, PlanTier } from '@prisma/client';

export interface JWTPayload {
  id: string;
  sub: string;
  role: UserRole;
  candidateId: string;
  partyId?: string | null;
  email?: string;
  iat?: number;
  exp?: number;
  planTier?: PlanTier;
  purpose?: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  code?: string;
  message?: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasMore?: boolean;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface PublishResult {
  externalId: string;
  externalUrl?: string;
  providerResponse: any;
}

export interface ChannelAdapter {
  send(payload: any, config: any): Promise<PublishResult>;
  getDeliveryStatus?(externalId: string, config: any): Promise<any>;
}