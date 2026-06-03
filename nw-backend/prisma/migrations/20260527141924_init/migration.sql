-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('SUPER_ADMIN', 'PARTY_ADMIN', 'CANDIDATE', 'CAMPAIGN_MANAGER', 'FIELD_AGENT', 'VIEWER');

-- CreateEnum
CREATE TYPE "TenantType" AS ENUM ('PARTY', 'CANDIDATE', 'INSTITUTION');

-- CreateEnum
CREATE TYPE "ElectionType" AS ENUM ('GRAM_PANCHAYAT', 'BLOCK_PANCHAYAT', 'ZILA_PARISHAD', 'MUNICIPAL', 'VIDHAN_SABHA', 'LOK_SABHA', 'INSTITUTIONAL');

-- CreateEnum
CREATE TYPE "PlanTier" AS ENUM ('PLAN_1', 'PLAN_2', 'PLAN_3', 'PLAN_4', 'PLAN_5', 'PROFILE_BUILDER', 'DORMANT');

-- CreateEnum
CREATE TYPE "SubscriptionStatus" AS ENUM ('TRIALING', 'ACTIVE', 'PAST_DUE', 'SUSPENDED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "PublishChannel" AS ENUM ('FACEBOOK', 'INSTAGRAM', 'YOUTUBE', 'WHATSAPP', 'TELEGRAM', 'TWITTER', 'KOO', 'SHARECHAT', 'LINKEDIN', 'SMS', 'ROBOCALL', 'EMAIL', 'GOOGLE_BUSINESS', 'FIREBASE_PUSH', 'QR_CAMPAIGN');

-- CreateEnum
CREATE TYPE "PublishStatus" AS ENUM ('DRAFT', 'APPROVED', 'SCHEDULED', 'PUBLISHING', 'PUBLISHED', 'FAILED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "ContentType" AS ENUM ('TEXT', 'IMAGE', 'VIDEO', 'AUDIO', 'DOCUMENT', 'CAROUSEL', 'POLL');

-- CreateEnum
CREATE TYPE "ContentStatus" AS ENUM ('DRAFT', 'PENDING_APPROVAL', 'APPROVED', 'REJECTED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "CampaignStatus" AS ENUM ('PLANNING', 'ACTIVE', 'PAUSED', 'COMPLETED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "CalendarEventType" AS ENUM ('MILESTONE', 'RALLY', 'DOOR_TO_DOOR', 'TASK', 'SILENT_PERIOD', 'POLLING_DAY');

-- CreateEnum
CREATE TYPE "AgentLevel" AS ENUM ('DISTRICT_INCHARGE', 'AREA_COORDINATOR', 'BOOTH_AGENT', 'VOLUNTEER');

-- CreateEnum
CREATE TYPE "VoterSupport" AS ENUM ('CONFIRMED_SUPPORTER', 'LIKELY_SUPPORTER', 'SWING', 'LIKELY_OPPOSITION', 'OPPOSITION', 'UNKNOWN');

-- CreateEnum
CREATE TYPE "ConsentType" AS ENUM ('DATA_PROCESSING', 'WHATSAPP', 'SMS', 'SURVEY', 'ALL');

-- CreateEnum
CREATE TYPE "ConsentMethod" AS ENUM ('VERBAL', 'WRITTEN', 'DIGITAL_CHECKBOX', 'OTP_VERIFIED');

-- CreateEnum
CREATE TYPE "GeoLevel" AS ENUM ('COUNTRY', 'STATE', 'DISTRICT', 'CONSTITUENCY', 'SECTOR', 'BOOTH', 'MICRO_ZONE');

-- CreateEnum
CREATE TYPE "OppTier" AS ENUM ('HOT', 'WARM', 'COLD', 'NEUTRAL');

-- CreateEnum
CREATE TYPE "NotifType" AS ENUM ('PUBLISH_SUCCESS', 'PUBLISH_FAILED', 'AI_CREDIT_LOW', 'SUBSCRIPTION_EXPIRING', 'AGENT_TASK_OVERDUE', 'BOOTH_TURNOUT_ALERT', 'IMPORT_COMPLETE', 'IMPORT_FAILED', 'KYC_VERIFIED', 'KYC_REJECTED', 'SYSTEM');

-- CreateEnum
CREATE TYPE "TaskType" AS ENUM ('DOOR_TO_DOOR', 'VOTER_CONTACT', 'BOOTH_DUTY', 'MATERIAL_DISTRIBUTION', 'SURVEY', 'OTHER');

-- CreateEnum
CREATE TYPE "Sentiment" AS ENUM ('POSITIVE', 'NEUTRAL', 'NEGATIVE');

-- CreateEnum
CREATE TYPE "TaskStatus" AS ENUM ('PENDING', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'OVERDUE');

-- CreateEnum
CREATE TYPE "WatchPriority" AS ENUM ('PRIMARY', 'SECONDARY', 'EXPLORE');

-- CreateEnum
CREATE TYPE "EciCategory" AS ENUM ('PUBLICITY', 'TRAVEL', 'PUBLIC_MEETINGS', 'AGENTS', 'OFFICE', 'MISCELLANEOUS');

-- CreateEnum
CREATE TYPE "DocumentType" AS ENUM ('AFFIDAVIT', 'NOMINATION', 'ASSET_DECLARATION', 'MANIFESTO', 'KYC_PROOF', 'OTHER');

-- CreateEnum
CREATE TYPE "InvoiceStatus" AS ENUM ('DRAFT', 'OPEN', 'PAID', 'VOID', 'OVERDUE');

-- CreateEnum
CREATE TYPE "AddonType" AS ENUM ('AI_TEXT_PACK', 'AI_IMAGE_PACK', 'SMS_PACK', 'ROBOCALL_PACK', 'SOCIAL_ACCOUNT');

-- CreateEnum
CREATE TYPE "AiModel" AS ENUM ('GROQ_LLAMA', 'GPT4O_MINI', 'GEMINI_1_5_FLASH', 'GEMINI_1_5_PRO', 'CLAUDE_HAIKU', 'CLAUDE_SONNET', 'STABILITY_AI');

-- CreateEnum
CREATE TYPE "AiGenerationType" AS ENUM ('TEXT', 'SPEECH', 'IMAGE', 'TRANSLATION');

-- CreateEnum
CREATE TYPE "KycStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'EXPIRED');

-- CreateEnum
CREATE TYPE "ElectionDayStatus" AS ENUM ('NOT_YET', 'ARRIVED', 'VOTED');

-- CreateEnum
CREATE TYPE "AiGuardrailDecision" AS ENUM ('SAFE', 'FLAGGED', 'BLOCKED');

-- CreateTable
CREATE TABLE "parties" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "logoUrl" TEXT,
    "symbol" TEXT,
    "primaryColor" TEXT,
    "secondaryColor" TEXT,
    "websiteUrl" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "parties_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "candidates" (
    "id" TEXT NOT NULL,
    "partyId" TEXT,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "electionType" "ElectionType" NOT NULL,
    "constituency" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "district" TEXT,
    "photoUrl" TEXT,
    "bio" TEXT,
    "manifesto" TEXT,
    "primaryColor" TEXT,
    "secondaryColor" TEXT,
    "websiteUrl" TEXT,
    "isLongTerm" BOOLEAN NOT NULL DEFAULT false,
    "electionDate" TIMESTAMP(3),
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "kycVerified" BOOLEAN NOT NULL DEFAULT false,
    "knowledgeBase" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "candidates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "candidateId" TEXT NOT NULL,
    "partyId" TEXT,
    "supabaseUid" TEXT,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "fullName" TEXT NOT NULL,
    "role" "UserRole" NOT NULL DEFAULT 'FIELD_AGENT',
    "avatarUrl" TEXT,
    "designation" TEXT,
    "areaAssignment" TEXT,
    "twoFactorEnabled" BOOLEAN NOT NULL DEFAULT false,
    "twoFactorSecret" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "lastLoginAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "kycStatus" "KycStatus" DEFAULT 'PENDING',
    "kycSessionId" TEXT,
    "kycRejectionReason" TEXT,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "refresh_tokens" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "family" TEXT NOT NULL,
    "isUsed" BOOLEAN NOT NULL DEFAULT false,
    "isRevoked" BOOLEAN NOT NULL DEFAULT false,
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "refresh_tokens_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "otp_records" (
    "id" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "otpHash" TEXT NOT NULL,
    "purpose" TEXT NOT NULL,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "isUsed" BOOLEAN NOT NULL DEFAULT false,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "otp_records_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_sessions" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "ipAddress" TEXT NOT NULL,
    "userAgent" TEXT NOT NULL,
    "deviceName" TEXT,
    "lastActiveAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "candidate_documents" (
    "id" TEXT NOT NULL,
    "candidateId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" "DocumentType" NOT NULL,
    "url" TEXT NOT NULL,
    "sizeBytes" INTEGER NOT NULL,
    "mimeType" TEXT NOT NULL,
    "isPublic" BOOLEAN NOT NULL DEFAULT false,
    "uploadedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "candidate_documents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "campaigns" (
    "id" TEXT NOT NULL,
    "candidateId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "status" "CampaignStatus" NOT NULL DEFAULT 'PLANNING',
    "startDate" TIMESTAMP(3),
    "endDate" TIMESTAMP(3),
    "electionDate" TIMESTAMP(3),
    "budget" DECIMAL(12,2),
    "spent" DECIMAL(12,2),
    "tags" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "campaigns_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "campaign_tasks" (
    "id" TEXT NOT NULL,
    "candidateId" TEXT NOT NULL,
    "campaignId" TEXT NOT NULL,
    "type" "TaskType" NOT NULL DEFAULT 'OTHER',
    "title" TEXT NOT NULL,
    "description" TEXT,
    "boothNumber" TEXT,
    "status" "TaskStatus" NOT NULL DEFAULT 'PENDING',
    "dueDate" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "campaign_tasks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "calendar_events" (
    "id" TEXT NOT NULL,
    "candidateId" TEXT NOT NULL,
    "campaignId" TEXT,
    "type" "CalendarEventType" NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "date" TIMESTAMP(3) NOT NULL,
    "endDate" TIMESTAMP(3),
    "venue" TEXT,
    "geoLat" DECIMAL(10,7),
    "geoLng" DECIMAL(10,7),
    "crowdEstimate" INTEGER,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "assignedUserIds" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "reminderSentAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "calendar_events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "content_templates" (
    "id" TEXT NOT NULL,
    "candidateId" TEXT,
    "partyId" TEXT,
    "name" TEXT NOT NULL,
    "type" "ContentType" NOT NULL,
    "channel" "PublishChannel",
    "body" TEXT,
    "thumbnailUrl" TEXT,
    "variables" JSONB NOT NULL DEFAULT '{}',
    "language" TEXT NOT NULL DEFAULT 'hi',
    "isPlatform" BOOLEAN NOT NULL DEFAULT false,
    "usageCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "content_templates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "contents" (
    "id" TEXT NOT NULL,
    "candidateId" TEXT NOT NULL,
    "campaignId" TEXT,
    "templateId" TEXT,
    "createdByUserId" TEXT NOT NULL,
    "type" "ContentType" NOT NULL,
    "status" "ContentStatus" NOT NULL DEFAULT 'DRAFT',
    "title" TEXT,
    "body" TEXT,
    "mediaUrls" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "thumbnailUrl" TEXT,
    "language" TEXT NOT NULL DEFAULT 'hi',
    "tags" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "aiGenerated" BOOLEAN NOT NULL DEFAULT false,
    "aiModel" "AiModel",
    "aiPrompt" TEXT,
    "isWatermarked" BOOLEAN NOT NULL DEFAULT false,
    "approvalRequired" BOOLEAN NOT NULL DEFAULT false,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "contents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "content_approvals" (
    "id" TEXT NOT NULL,
    "candidateId" TEXT NOT NULL,
    "contentId" TEXT NOT NULL,
    "reviewerId" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "comment" TEXT,
    "reviewedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "content_approvals_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "publish_jobs" (
    "id" TEXT NOT NULL,
    "candidateId" TEXT NOT NULL,
    "contentId" TEXT NOT NULL,
    "channel" "PublishChannel" NOT NULL,
    "status" "PublishStatus" NOT NULL DEFAULT 'DRAFT',
    "scheduledAt" TIMESTAMP(3),
    "publishedAt" TIMESTAMP(3),
    "externalId" TEXT,
    "externalUrl" TEXT,
    "channelOptions" JSONB,
    "errorMessage" TEXT,
    "retryCount" INTEGER NOT NULL DEFAULT 0,
    "nextRetryAt" TIMESTAMP(3),
    "reach" INTEGER,
    "impressions" INTEGER,
    "engagement" INTEGER,
    "analyticsUpdatedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "publish_jobs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "channel_configs" (
    "id" TEXT NOT NULL,
    "candidateId" TEXT NOT NULL,
    "channel" "PublishChannel" NOT NULL,
    "accessToken" TEXT,
    "refreshToken" TEXT,
    "expiresAt" TIMESTAMP(3),
    "accountId" TEXT,
    "accountName" TEXT,
    "accountUrl" TEXT,
    "metadata" JSONB,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "connectedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "channel_configs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "broadcast_lists" (
    "id" TEXT NOT NULL,
    "candidateId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "filters" JSONB NOT NULL DEFAULT '{}',
    "memberCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "broadcast_lists_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "agents" (
    "id" TEXT NOT NULL,
    "candidateId" TEXT NOT NULL,
    "supervisorId" TEXT,
    "userId" TEXT,
    "name" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "email" TEXT,
    "level" "AgentLevel" NOT NULL DEFAULT 'BOOTH_AGENT',
    "zone" TEXT,
    "boothNumbers" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "lastActiveAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "agents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "agent_tasks" (
    "id" TEXT NOT NULL,
    "candidateId" TEXT NOT NULL,
    "agentId" TEXT NOT NULL,
    "assignedByUserId" TEXT NOT NULL,
    "type" "TaskType" NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "boothNumber" TEXT,
    "status" "TaskStatus" NOT NULL DEFAULT 'PENDING',
    "dueDate" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "completionNote" TEXT,
    "geoLocation" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "agent_tasks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "voters" (
    "id" TEXT NOT NULL,
    "candidateId" TEXT NOT NULL,
    "agentId" TEXT,
    "name" TEXT NOT NULL,
    "phone" TEXT,
    "alternatePhone" TEXT,
    "epicId" TEXT,
    "boothNumber" TEXT,
    "address" TEXT,
    "age" INTEGER,
    "gender" TEXT,
    "supportStatus" "VoterSupport" NOT NULL DEFAULT 'UNKNOWN',
    "isSupporter" BOOLEAN,
    "consentGiven" BOOLEAN NOT NULL DEFAULT false,
    "tags" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "surveyResponse" JSONB,
    "lastContactAt" TIMESTAMP(3),
    "lastContactType" TEXT,
    "notes" TEXT,
    "electionDayStatus" "ElectionDayStatus",
    "dndBlocked" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "voters_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "voter_survey_responses" (
    "id" TEXT NOT NULL,
    "candidateId" TEXT NOT NULL,
    "voterId" TEXT,
    "agentId" TEXT,
    "answers" JSONB NOT NULL,
    "geoLat" DECIMAL(10,7),
    "geoLng" DECIMAL(10,7),
    "notes" TEXT,
    "recordedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "voter_survey_responses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "consent_records" (
    "id" TEXT NOT NULL,
    "candidateId" TEXT NOT NULL,
    "voterId" TEXT NOT NULL,
    "agentId" TEXT,
    "consentType" "ConsentType" NOT NULL,
    "method" "ConsentMethod" NOT NULL,
    "language" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "geoLat" DECIMAL(10,7),
    "geoLng" DECIMAL(10,7),
    "recordedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "withdrawnAt" TIMESTAMP(3),
    "withdrawalReason" TEXT,

    CONSTRAINT "consent_records_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "geo_nodes" (
    "id" TEXT NOT NULL,
    "candidateId" TEXT,
    "parentId" TEXT,
    "level" "GeoLevel" NOT NULL,
    "name" TEXT NOT NULL,
    "code" TEXT,
    "boothNumber" TEXT,
    "address" TEXT,
    "estimatedVoters" INTEGER,
    "geoPolygon" JSONB,
    "centroidLat" DECIMAL(10,7),
    "centroidLng" DECIMAL(10,7),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "geo_nodes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "micro_zones" (
    "id" TEXT NOT NULL,
    "candidateId" TEXT NOT NULL,
    "parentSectorId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "estimatedHouseholds" INTEGER,
    "estimatedVoters" INTEGER,
    "geoPolygon" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "micro_zones_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "booth_historical_results" (
    "id" TEXT NOT NULL,
    "geoNodeId" TEXT NOT NULL,
    "electionYear" INTEGER NOT NULL,
    "electionType" "ElectionType" NOT NULL,
    "totalVoters" INTEGER,
    "turnout" DECIMAL(5,2),
    "results" JSONB NOT NULL,
    "winner" TEXT,
    "winnerParty" TEXT,
    "margin" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "booth_historical_results_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "opportunity_indexes" (
    "id" TEXT NOT NULL,
    "candidateId" TEXT NOT NULL,
    "geoNodeId" TEXT NOT NULL,
    "tier" "OppTier" NOT NULL,
    "overallScore" DECIMAL(5,2) NOT NULL,
    "voterDensityScore" DECIMAL(5,2),
    "historicalMarginScore" DECIMAL(5,2),
    "competitorStrengthScore" DECIMAL(5,2),
    "agentCoverageScore" DECIMAL(5,2),
    "supporterRateScore" DECIMAL(5,2),
    "recommendation" TEXT,
    "computedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "opportunity_indexes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "subscriptions" (
    "id" TEXT NOT NULL,
    "candidateId" TEXT NOT NULL,
    "planTier" "PlanTier" NOT NULL,
    "status" "SubscriptionStatus" NOT NULL DEFAULT 'TRIALING',
    "priceMonthly" INTEGER NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'INR',
    "trialEndsAt" TIMESTAMP(3),
    "currentPeriodStart" TIMESTAMP(3) NOT NULL,
    "currentPeriodEnd" TIMESTAMP(3) NOT NULL,
    "cancelAtPeriodEnd" BOOLEAN NOT NULL DEFAULT false,
    "cancelledAt" TIMESTAMP(3),
    "razorpaySubId" TEXT,
    "razorpayCustomerId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "subscriptions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "plan_features" (
    "id" TEXT NOT NULL,
    "category" TEXT,
    "description" TEXT,
    "label" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "plan_features_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "plan_feature_values" (
    "id" TEXT NOT NULL,
    "featureId" TEXT NOT NULL,
    "planTier" "PlanTier" NOT NULL,
    "value" TEXT NOT NULL,

    CONSTRAINT "plan_feature_values_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ai_guardrail_logs" (
    "id" TEXT NOT NULL,
    "candidateId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "model" "AiModel" NOT NULL,
    "generationType" "AiGenerationType" NOT NULL,
    "promptHash" TEXT NOT NULL,
    "outputHash" TEXT,
    "decision" "AiGuardrailDecision" NOT NULL,
    "reason" TEXT,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ai_guardrail_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "invoices" (
    "id" TEXT NOT NULL,
    "candidateId" TEXT NOT NULL,
    "subscriptionId" TEXT,
    "razorpayInvoiceId" TEXT,
    "razorpayPaymentId" TEXT,
    "number" TEXT NOT NULL,
    "status" "InvoiceStatus" NOT NULL,
    "description" TEXT NOT NULL,
    "amountDue" INTEGER NOT NULL,
    "amountPaid" INTEGER NOT NULL DEFAULT 0,
    "currency" TEXT NOT NULL DEFAULT 'INR',
    "tax" INTEGER,
    "lineItems" JSONB NOT NULL,
    "pdfUrl" TEXT,
    "dueDate" TIMESTAMP(3),
    "paidAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "invoices_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "add_ons" (
    "id" TEXT NOT NULL,
    "candidateId" TEXT NOT NULL,
    "subscriptionId" TEXT,
    "invoiceId" TEXT,
    "type" "AddonType" NOT NULL,
    "quantity" INTEGER NOT NULL,
    "remaining" INTEGER NOT NULL,
    "priceTotal" INTEGER NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "purchasedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "add_ons_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ai_credit_logs" (
    "id" TEXT NOT NULL,
    "candidateId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "contentId" TEXT,
    "model" "AiModel" NOT NULL,
    "generationType" "AiGenerationType" NOT NULL,
    "prompt" TEXT,
    "language" TEXT,
    "creditsUsed" INTEGER NOT NULL,
    "latencyMs" INTEGER,
    "success" BOOLEAN NOT NULL,
    "errorCode" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ai_credit_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notifications" (
    "id" TEXT NOT NULL,
    "candidateId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "type" "NotifType" NOT NULL,
    "title" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "metadata" JSONB,
    "isRead" BOOLEAN NOT NULL DEFAULT false,
    "readAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notifications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notification_preferences" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "emailEnabled" BOOLEAN NOT NULL DEFAULT true,
    "emailTypes" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "pushEnabled" BOOLEAN NOT NULL DEFAULT true,
    "pushTypes" TEXT[] DEFAULT ARRAY['ALL']::TEXT[],
    "whatsappEnabled" BOOLEAN NOT NULL DEFAULT false,
    "whatsappTypes" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "notification_preferences_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "fcm_tokens" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "platform" TEXT NOT NULL,
    "deviceName" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "fcm_tokens_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit_logs" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "candidateId" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "resource" TEXT NOT NULL,
    "resourceId" TEXT,
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "statusCode" INTEGER,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "erasure_requests" (
    "id" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "candidateId" TEXT NOT NULL,
    "reason" TEXT,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "erasure_requests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "agent_checkins" (
    "id" TEXT NOT NULL,
    "candidateId" TEXT NOT NULL,
    "agentId" TEXT NOT NULL,
    "geoNodeId" TEXT NOT NULL,
    "lat" DECIMAL(10,7) NOT NULL,
    "lng" DECIMAL(10,7) NOT NULL,
    "distanceFromBooth" DECIMAL(8,2),
    "checkedInAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "agent_checkins_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "booth_turnout_reports" (
    "id" TEXT NOT NULL,
    "candidateId" TEXT NOT NULL,
    "geoNodeId" TEXT NOT NULL,
    "hour" INTEGER NOT NULL,
    "estimatedTurnout" DECIMAL(5,2) NOT NULL,
    "reportedByAgentId" TEXT NOT NULL,
    "reportedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "booth_turnout_reports_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "area_watches" (
    "id" TEXT NOT NULL,
    "candidateId" TEXT NOT NULL,
    "geoNodeIds" TEXT[],
    "priority" "WatchPriority" NOT NULL DEFAULT 'PRIMARY',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "area_watches_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "area_plans" (
    "id" TEXT NOT NULL,
    "areaWatchId" TEXT NOT NULL,
    "candidateId" TEXT NOT NULL,
    "targetDate" TIMESTAMP(3) NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "milestones" JSONB NOT NULL,
    "kpis" JSONB NOT NULL,
    "budgetEstimate" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "area_plans_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "recommendation_feedbacks" (
    "id" TEXT NOT NULL,
    "candidateId" TEXT NOT NULL,
    "geoNodeId" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "recommendation_feedbacks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "feature_flags" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "enabled" BOOLEAN NOT NULL DEFAULT false,
    "value" JSONB,
    "tenantId" TEXT,
    "updatedBy" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "feature_flags_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "press_releases" (
    "id" TEXT NOT NULL,
    "candidateId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "mediaUrls" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "publishedAt" TIMESTAMP(3),
    "isPublic" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "press_releases_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "press_clippings" (
    "id" TEXT NOT NULL,
    "candidateId" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "headline" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "publicationDate" TIMESTAMP(3) NOT NULL,
    "sentiment" "Sentiment" NOT NULL DEFAULT 'NEUTRAL',
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "press_clippings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "expense_ledger" (
    "id" TEXT NOT NULL,
    "candidateId" TEXT NOT NULL,
    "createdByUserId" TEXT,
    "date" TIMESTAMP(3) NOT NULL,
    "category" "EciCategory" NOT NULL,
    "vendor" TEXT NOT NULL,
    "amount" INTEGER NOT NULL,
    "description" TEXT,
    "eventId" TEXT,
    "invoiceUrl" TEXT,
    "locked" BOOLEAN NOT NULL DEFAULT false,
    "autoGenerated" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "expense_ledger_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "whatsapp_messages" (
    "id" TEXT NOT NULL,
    "candidateId" TEXT,
    "messageId" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "direction" TEXT NOT NULL,
    "body" TEXT,
    "status" TEXT NOT NULL,
    "rawPayload" JSONB,
    "receivedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "whatsapp_messages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "analytics_snapshots" (
    "id" TEXT NOT NULL,
    "candidateId" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "reach" INTEGER NOT NULL DEFAULT 0,
    "impressions" INTEGER NOT NULL DEFAULT 0,
    "engagement" INTEGER NOT NULL DEFAULT 0,
    "posts" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "analytics_snapshots_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "webhook_subscriptions" (
    "id" TEXT NOT NULL,
    "candidateId" TEXT NOT NULL,
    "targetUrl" TEXT NOT NULL,
    "events" TEXT[],
    "signingSecret" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "webhook_subscriptions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "webhook_delivery_logs" (
    "id" TEXT NOT NULL,
    "webhookSubscriptionId" TEXT NOT NULL,
    "event" TEXT NOT NULL,
    "payload" JSONB NOT NULL,
    "statusCode" INTEGER NOT NULL,
    "isSuccess" BOOLEAN NOT NULL,
    "error" TEXT,
    "attemptCount" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "webhook_delivery_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "parties_name_key" ON "parties"("name");

-- CreateIndex
CREATE UNIQUE INDEX "parties_slug_key" ON "parties"("slug");

-- CreateIndex
CREATE INDEX "parties_isActive_idx" ON "parties"("isActive");

-- CreateIndex
CREATE UNIQUE INDEX "candidates_slug_key" ON "candidates"("slug");

-- CreateIndex
CREATE INDEX "candidates_partyId_idx" ON "candidates"("partyId");

-- CreateIndex
CREATE INDEX "candidates_electionType_idx" ON "candidates"("electionType");

-- CreateIndex
CREATE INDEX "candidates_state_idx" ON "candidates"("state");

-- CreateIndex
CREATE INDEX "candidates_isActive_idx" ON "candidates"("isActive");

-- CreateIndex
CREATE UNIQUE INDEX "users_supabaseUid_key" ON "users"("supabaseUid");

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE INDEX "users_candidateId_idx" ON "users"("candidateId");

-- CreateIndex
CREATE INDEX "users_candidateId_role_idx" ON "users"("candidateId", "role");

-- CreateIndex
CREATE UNIQUE INDEX "refresh_tokens_tokenHash_key" ON "refresh_tokens"("tokenHash");

-- CreateIndex
CREATE INDEX "refresh_tokens_userId_idx" ON "refresh_tokens"("userId");

-- CreateIndex
CREATE INDEX "refresh_tokens_family_idx" ON "refresh_tokens"("family");

-- CreateIndex
CREATE INDEX "refresh_tokens_expiresAt_idx" ON "refresh_tokens"("expiresAt");

-- CreateIndex
CREATE INDEX "otp_records_phone_purpose_isUsed_idx" ON "otp_records"("phone", "purpose", "isUsed");

-- CreateIndex
CREATE INDEX "otp_records_expiresAt_idx" ON "otp_records"("expiresAt");

-- CreateIndex
CREATE INDEX "user_sessions_userId_idx" ON "user_sessions"("userId");

-- CreateIndex
CREATE INDEX "user_sessions_expiresAt_idx" ON "user_sessions"("expiresAt");

-- CreateIndex
CREATE INDEX "candidate_documents_candidateId_idx" ON "candidate_documents"("candidateId");

-- CreateIndex
CREATE INDEX "candidate_documents_candidateId_type_idx" ON "candidate_documents"("candidateId", "type");

-- CreateIndex
CREATE INDEX "campaigns_candidateId_idx" ON "campaigns"("candidateId");

-- CreateIndex
CREATE INDEX "campaigns_candidateId_status_idx" ON "campaigns"("candidateId", "status");

-- CreateIndex
CREATE INDEX "campaigns_startDate_endDate_idx" ON "campaigns"("startDate", "endDate");

-- CreateIndex
CREATE INDEX "campaign_tasks_campaignId_idx" ON "campaign_tasks"("campaignId");

-- CreateIndex
CREATE INDEX "campaign_tasks_candidateId_idx" ON "campaign_tasks"("candidateId");

-- CreateIndex
CREATE INDEX "campaign_tasks_campaignId_status_idx" ON "campaign_tasks"("campaignId", "status");

-- CreateIndex
CREATE INDEX "campaign_tasks_candidateId_status_idx" ON "campaign_tasks"("candidateId", "status");

-- CreateIndex
CREATE INDEX "calendar_events_candidateId_idx" ON "calendar_events"("candidateId");

-- CreateIndex
CREATE INDEX "calendar_events_campaignId_idx" ON "calendar_events"("campaignId");

-- CreateIndex
CREATE INDEX "calendar_events_candidateId_date_idx" ON "calendar_events"("candidateId", "date");

-- CreateIndex
CREATE INDEX "calendar_events_candidateId_type_idx" ON "calendar_events"("candidateId", "type");

-- CreateIndex
CREATE INDEX "content_templates_candidateId_idx" ON "content_templates"("candidateId");

-- CreateIndex
CREATE INDEX "content_templates_partyId_idx" ON "content_templates"("partyId");

-- CreateIndex
CREATE INDEX "content_templates_type_channel_idx" ON "content_templates"("type", "channel");

-- CreateIndex
CREATE INDEX "content_templates_isPlatform_idx" ON "content_templates"("isPlatform");

-- CreateIndex
CREATE INDEX "contents_candidateId_idx" ON "contents"("candidateId");

-- CreateIndex
CREATE INDEX "contents_campaignId_idx" ON "contents"("campaignId");

-- CreateIndex
CREATE INDEX "contents_candidateId_type_idx" ON "contents"("candidateId", "type");

-- CreateIndex
CREATE INDEX "contents_candidateId_status_idx" ON "contents"("candidateId", "status");

-- CreateIndex
CREATE INDEX "contents_candidateId_language_idx" ON "contents"("candidateId", "language");

-- CreateIndex
CREATE INDEX "contents_candidateId_createdAt_idx" ON "contents"("candidateId", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "contents_candidateId_aiGenerated_idx" ON "contents"("candidateId", "aiGenerated");

-- CreateIndex
CREATE INDEX "content_approvals_contentId_idx" ON "content_approvals"("contentId");

-- CreateIndex
CREATE INDEX "content_approvals_candidateId_idx" ON "content_approvals"("candidateId");

-- CreateIndex
CREATE INDEX "content_approvals_reviewerId_idx" ON "content_approvals"("reviewerId");

-- CreateIndex
CREATE INDEX "publish_jobs_candidateId_idx" ON "publish_jobs"("candidateId");

-- CreateIndex
CREATE INDEX "publish_jobs_contentId_idx" ON "publish_jobs"("contentId");

-- CreateIndex
CREATE INDEX "publish_jobs_candidateId_status_idx" ON "publish_jobs"("candidateId", "status");

-- CreateIndex
CREATE INDEX "publish_jobs_candidateId_channel_idx" ON "publish_jobs"("candidateId", "channel");

-- CreateIndex
CREATE INDEX "publish_jobs_scheduledAt_idx" ON "publish_jobs"("scheduledAt");

-- CreateIndex
CREATE INDEX "publish_jobs_nextRetryAt_idx" ON "publish_jobs"("nextRetryAt");

-- CreateIndex
CREATE INDEX "channel_configs_candidateId_isActive_idx" ON "channel_configs"("candidateId", "isActive");

-- CreateIndex
CREATE INDEX "channel_configs_expiresAt_idx" ON "channel_configs"("expiresAt");

-- CreateIndex
CREATE UNIQUE INDEX "channel_configs_candidateId_channel_key" ON "channel_configs"("candidateId", "channel");

-- CreateIndex
CREATE INDEX "broadcast_lists_candidateId_idx" ON "broadcast_lists"("candidateId");

-- CreateIndex
CREATE INDEX "agents_candidateId_idx" ON "agents"("candidateId");

-- CreateIndex
CREATE INDEX "agents_supervisorId_idx" ON "agents"("supervisorId");

-- CreateIndex
CREATE INDEX "agents_candidateId_zone_idx" ON "agents"("candidateId", "zone");

-- CreateIndex
CREATE INDEX "agents_candidateId_level_idx" ON "agents"("candidateId", "level");

-- CreateIndex
CREATE INDEX "agents_candidateId_isActive_idx" ON "agents"("candidateId", "isActive");

-- CreateIndex
CREATE INDEX "agent_tasks_agentId_idx" ON "agent_tasks"("agentId");

-- CreateIndex
CREATE INDEX "agent_tasks_candidateId_idx" ON "agent_tasks"("candidateId");

-- CreateIndex
CREATE INDEX "agent_tasks_candidateId_status_idx" ON "agent_tasks"("candidateId", "status");

-- CreateIndex
CREATE INDEX "agent_tasks_candidateId_dueDate_idx" ON "agent_tasks"("candidateId", "dueDate");

-- CreateIndex
CREATE INDEX "voters_candidateId_idx" ON "voters"("candidateId");

-- CreateIndex
CREATE INDEX "voters_agentId_idx" ON "voters"("agentId");

-- CreateIndex
CREATE INDEX "voters_candidateId_boothNumber_idx" ON "voters"("candidateId", "boothNumber");

-- CreateIndex
CREATE INDEX "voters_candidateId_supportStatus_idx" ON "voters"("candidateId", "supportStatus");

-- CreateIndex
CREATE INDEX "voters_candidateId_epicId_idx" ON "voters"("candidateId", "epicId");

-- CreateIndex
CREATE INDEX "voters_candidateId_phone_idx" ON "voters"("candidateId", "phone");

-- CreateIndex
CREATE INDEX "voters_candidateId_consentGiven_idx" ON "voters"("candidateId", "consentGiven");

-- CreateIndex
CREATE INDEX "voter_survey_responses_candidateId_idx" ON "voter_survey_responses"("candidateId");

-- CreateIndex
CREATE INDEX "voter_survey_responses_voterId_idx" ON "voter_survey_responses"("voterId");

-- CreateIndex
CREATE INDEX "voter_survey_responses_agentId_idx" ON "voter_survey_responses"("agentId");

-- CreateIndex
CREATE INDEX "voter_survey_responses_candidateId_recordedAt_idx" ON "voter_survey_responses"("candidateId", "recordedAt" DESC);

-- CreateIndex
CREATE INDEX "consent_records_candidateId_idx" ON "consent_records"("candidateId");

-- CreateIndex
CREATE INDEX "consent_records_voterId_idx" ON "consent_records"("voterId");

-- CreateIndex
CREATE INDEX "consent_records_voterId_consentType_status_idx" ON "consent_records"("voterId", "consentType", "status");

-- CreateIndex
CREATE INDEX "consent_records_expiresAt_idx" ON "consent_records"("expiresAt");

-- CreateIndex
CREATE INDEX "geo_nodes_parentId_idx" ON "geo_nodes"("parentId");

-- CreateIndex
CREATE INDEX "geo_nodes_candidateId_idx" ON "geo_nodes"("candidateId");

-- CreateIndex
CREATE INDEX "geo_nodes_level_idx" ON "geo_nodes"("level");

-- CreateIndex
CREATE INDEX "geo_nodes_candidateId_boothNumber_idx" ON "geo_nodes"("candidateId", "boothNumber");

-- CreateIndex
CREATE INDEX "micro_zones_candidateId_idx" ON "micro_zones"("candidateId");

-- CreateIndex
CREATE INDEX "micro_zones_parentSectorId_idx" ON "micro_zones"("parentSectorId");

-- CreateIndex
CREATE INDEX "booth_historical_results_geoNodeId_idx" ON "booth_historical_results"("geoNodeId");

-- CreateIndex
CREATE UNIQUE INDEX "booth_historical_results_geoNodeId_electionYear_electionTyp_key" ON "booth_historical_results"("geoNodeId", "electionYear", "electionType");

-- CreateIndex
CREATE INDEX "opportunity_indexes_candidateId_idx" ON "opportunity_indexes"("candidateId");

-- CreateIndex
CREATE INDEX "opportunity_indexes_candidateId_geoNodeId_idx" ON "opportunity_indexes"("candidateId", "geoNodeId");

-- CreateIndex
CREATE INDEX "opportunity_indexes_candidateId_tier_idx" ON "opportunity_indexes"("candidateId", "tier");

-- CreateIndex
CREATE INDEX "opportunity_indexes_candidateId_overallScore_idx" ON "opportunity_indexes"("candidateId", "overallScore" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "subscriptions_candidateId_key" ON "subscriptions"("candidateId");

-- CreateIndex
CREATE UNIQUE INDEX "subscriptions_razorpaySubId_key" ON "subscriptions"("razorpaySubId");

-- CreateIndex
CREATE INDEX "subscriptions_status_idx" ON "subscriptions"("status");

-- CreateIndex
CREATE INDEX "subscriptions_currentPeriodEnd_idx" ON "subscriptions"("currentPeriodEnd");

-- CreateIndex
CREATE UNIQUE INDEX "plan_feature_values_featureId_planTier_key" ON "plan_feature_values"("featureId", "planTier");

-- CreateIndex
CREATE INDEX "ai_guardrail_logs_candidateId_createdAt_idx" ON "ai_guardrail_logs"("candidateId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "invoices_number_key" ON "invoices"("number");

-- CreateIndex
CREATE INDEX "invoices_candidateId_idx" ON "invoices"("candidateId");

-- CreateIndex
CREATE INDEX "invoices_candidateId_status_idx" ON "invoices"("candidateId", "status");

-- CreateIndex
CREATE INDEX "invoices_createdAt_idx" ON "invoices"("createdAt" DESC);

-- CreateIndex
CREATE INDEX "add_ons_candidateId_idx" ON "add_ons"("candidateId");

-- CreateIndex
CREATE INDEX "add_ons_candidateId_type_remaining_idx" ON "add_ons"("candidateId", "type", "remaining");

-- CreateIndex
CREATE INDEX "add_ons_expiresAt_idx" ON "add_ons"("expiresAt");

-- CreateIndex
CREATE INDEX "ai_credit_logs_candidateId_idx" ON "ai_credit_logs"("candidateId");

-- CreateIndex
CREATE INDEX "ai_credit_logs_candidateId_createdAt_idx" ON "ai_credit_logs"("candidateId", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "ai_credit_logs_model_createdAt_idx" ON "ai_credit_logs"("model", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "notifications_userId_isRead_createdAt_idx" ON "notifications"("userId", "isRead", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "notifications_candidateId_idx" ON "notifications"("candidateId");

-- CreateIndex
CREATE INDEX "notifications_candidateId_type_idx" ON "notifications"("candidateId", "type");

-- CreateIndex
CREATE UNIQUE INDEX "notification_preferences_userId_key" ON "notification_preferences"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "fcm_tokens_token_key" ON "fcm_tokens"("token");

-- CreateIndex
CREATE INDEX "fcm_tokens_userId_isActive_idx" ON "fcm_tokens"("userId", "isActive");

-- CreateIndex
CREATE INDEX "audit_logs_candidateId_idx" ON "audit_logs"("candidateId");

-- CreateIndex
CREATE INDEX "audit_logs_userId_idx" ON "audit_logs"("userId");

-- CreateIndex
CREATE INDEX "audit_logs_createdAt_idx" ON "audit_logs"("createdAt" DESC);

-- CreateIndex
CREATE INDEX "audit_logs_resource_resourceId_idx" ON "audit_logs"("resource", "resourceId");

-- CreateIndex
CREATE INDEX "agent_checkins_candidateId_idx" ON "agent_checkins"("candidateId");

-- CreateIndex
CREATE INDEX "agent_checkins_agentId_idx" ON "agent_checkins"("agentId");

-- CreateIndex
CREATE INDEX "agent_checkins_geoNodeId_idx" ON "agent_checkins"("geoNodeId");

-- CreateIndex
CREATE INDEX "agent_checkins_checkedInAt_idx" ON "agent_checkins"("checkedInAt");

-- CreateIndex
CREATE INDEX "booth_turnout_reports_candidateId_idx" ON "booth_turnout_reports"("candidateId");

-- CreateIndex
CREATE INDEX "booth_turnout_reports_geoNodeId_reportedAt_idx" ON "booth_turnout_reports"("geoNodeId", "reportedAt" DESC);

-- CreateIndex
CREATE INDEX "area_watches_candidateId_isActive_idx" ON "area_watches"("candidateId", "isActive");

-- CreateIndex
CREATE INDEX "area_plans_areaWatchId_idx" ON "area_plans"("areaWatchId");

-- CreateIndex
CREATE INDEX "area_plans_candidateId_idx" ON "area_plans"("candidateId");

-- CreateIndex
CREATE INDEX "recommendation_feedbacks_candidateId_idx" ON "recommendation_feedbacks"("candidateId");

-- CreateIndex
CREATE UNIQUE INDEX "recommendation_feedbacks_candidateId_geoNodeId_key" ON "recommendation_feedbacks"("candidateId", "geoNodeId");

-- CreateIndex
CREATE UNIQUE INDEX "feature_flags_key_key" ON "feature_flags"("key");

-- CreateIndex
CREATE INDEX "feature_flags_tenantId_idx" ON "feature_flags"("tenantId");

-- CreateIndex
CREATE INDEX "press_releases_candidateId_idx" ON "press_releases"("candidateId");

-- CreateIndex
CREATE INDEX "press_releases_isPublic_idx" ON "press_releases"("isPublic");

-- CreateIndex
CREATE INDEX "press_clippings_candidateId_idx" ON "press_clippings"("candidateId");

-- CreateIndex
CREATE INDEX "press_clippings_publicationDate_idx" ON "press_clippings"("publicationDate");

-- CreateIndex
CREATE INDEX "expense_ledger_candidateId_idx" ON "expense_ledger"("candidateId");

-- CreateIndex
CREATE INDEX "expense_ledger_candidateId_category_idx" ON "expense_ledger"("candidateId", "category");

-- CreateIndex
CREATE INDEX "expense_ledger_date_idx" ON "expense_ledger"("date");

-- CreateIndex
CREATE UNIQUE INDEX "whatsapp_messages_messageId_key" ON "whatsapp_messages"("messageId");

-- CreateIndex
CREATE INDEX "whatsapp_messages_candidateId_idx" ON "whatsapp_messages"("candidateId");

-- CreateIndex
CREATE INDEX "whatsapp_messages_phone_idx" ON "whatsapp_messages"("phone");

-- CreateIndex
CREATE INDEX "whatsapp_messages_receivedAt_idx" ON "whatsapp_messages"("receivedAt");

-- CreateIndex
CREATE INDEX "analytics_snapshots_candidateId_idx" ON "analytics_snapshots"("candidateId");

-- CreateIndex
CREATE INDEX "analytics_snapshots_date_idx" ON "analytics_snapshots"("date");

-- CreateIndex
CREATE UNIQUE INDEX "analytics_snapshots_candidateId_date_key" ON "analytics_snapshots"("candidateId", "date");

-- CreateIndex
CREATE INDEX "webhook_subscriptions_candidateId_isActive_idx" ON "webhook_subscriptions"("candidateId", "isActive");

-- CreateIndex
CREATE INDEX "webhook_delivery_logs_webhookSubscriptionId_idx" ON "webhook_delivery_logs"("webhookSubscriptionId");

-- CreateIndex
CREATE INDEX "webhook_delivery_logs_createdAt_idx" ON "webhook_delivery_logs"("createdAt");

-- AddForeignKey
ALTER TABLE "candidates" ADD CONSTRAINT "candidates_partyId_fkey" FOREIGN KEY ("partyId") REFERENCES "parties"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_candidateId_fkey" FOREIGN KEY ("candidateId") REFERENCES "candidates"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_partyId_fkey" FOREIGN KEY ("partyId") REFERENCES "parties"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "refresh_tokens" ADD CONSTRAINT "refresh_tokens_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_sessions" ADD CONSTRAINT "user_sessions_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "candidate_documents" ADD CONSTRAINT "candidate_documents_candidateId_fkey" FOREIGN KEY ("candidateId") REFERENCES "candidates"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "campaigns" ADD CONSTRAINT "campaigns_candidateId_fkey" FOREIGN KEY ("candidateId") REFERENCES "candidates"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "campaign_tasks" ADD CONSTRAINT "campaign_tasks_candidateId_fkey" FOREIGN KEY ("candidateId") REFERENCES "candidates"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "campaign_tasks" ADD CONSTRAINT "campaign_tasks_campaignId_fkey" FOREIGN KEY ("campaignId") REFERENCES "campaigns"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "calendar_events" ADD CONSTRAINT "calendar_events_candidateId_fkey" FOREIGN KEY ("candidateId") REFERENCES "candidates"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "calendar_events" ADD CONSTRAINT "calendar_events_campaignId_fkey" FOREIGN KEY ("campaignId") REFERENCES "campaigns"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "content_templates" ADD CONSTRAINT "content_templates_candidateId_fkey" FOREIGN KEY ("candidateId") REFERENCES "candidates"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "content_templates" ADD CONSTRAINT "content_templates_partyId_fkey" FOREIGN KEY ("partyId") REFERENCES "parties"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "contents" ADD CONSTRAINT "contents_candidateId_fkey" FOREIGN KEY ("candidateId") REFERENCES "candidates"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "contents" ADD CONSTRAINT "contents_campaignId_fkey" FOREIGN KEY ("campaignId") REFERENCES "campaigns"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "contents" ADD CONSTRAINT "contents_templateId_fkey" FOREIGN KEY ("templateId") REFERENCES "content_templates"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "contents" ADD CONSTRAINT "contents_createdByUserId_fkey" FOREIGN KEY ("createdByUserId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "content_approvals" ADD CONSTRAINT "content_approvals_candidateId_fkey" FOREIGN KEY ("candidateId") REFERENCES "candidates"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "content_approvals" ADD CONSTRAINT "content_approvals_contentId_fkey" FOREIGN KEY ("contentId") REFERENCES "contents"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "content_approvals" ADD CONSTRAINT "content_approvals_reviewerId_fkey" FOREIGN KEY ("reviewerId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "publish_jobs" ADD CONSTRAINT "publish_jobs_candidateId_fkey" FOREIGN KEY ("candidateId") REFERENCES "candidates"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "publish_jobs" ADD CONSTRAINT "publish_jobs_contentId_fkey" FOREIGN KEY ("contentId") REFERENCES "contents"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "channel_configs" ADD CONSTRAINT "channel_configs_candidateId_fkey" FOREIGN KEY ("candidateId") REFERENCES "candidates"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "broadcast_lists" ADD CONSTRAINT "broadcast_lists_candidateId_fkey" FOREIGN KEY ("candidateId") REFERENCES "candidates"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "agents" ADD CONSTRAINT "agents_candidateId_fkey" FOREIGN KEY ("candidateId") REFERENCES "candidates"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "agents" ADD CONSTRAINT "agents_supervisorId_fkey" FOREIGN KEY ("supervisorId") REFERENCES "agents"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "agent_tasks" ADD CONSTRAINT "agent_tasks_candidateId_fkey" FOREIGN KEY ("candidateId") REFERENCES "candidates"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "agent_tasks" ADD CONSTRAINT "agent_tasks_agentId_fkey" FOREIGN KEY ("agentId") REFERENCES "agents"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "agent_tasks" ADD CONSTRAINT "agent_tasks_assignedByUserId_fkey" FOREIGN KEY ("assignedByUserId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "voters" ADD CONSTRAINT "voters_candidateId_fkey" FOREIGN KEY ("candidateId") REFERENCES "candidates"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "voters" ADD CONSTRAINT "voters_agentId_fkey" FOREIGN KEY ("agentId") REFERENCES "agents"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "voter_survey_responses" ADD CONSTRAINT "voter_survey_responses_candidateId_fkey" FOREIGN KEY ("candidateId") REFERENCES "candidates"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "voter_survey_responses" ADD CONSTRAINT "voter_survey_responses_voterId_fkey" FOREIGN KEY ("voterId") REFERENCES "voters"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "voter_survey_responses" ADD CONSTRAINT "voter_survey_responses_agentId_fkey" FOREIGN KEY ("agentId") REFERENCES "agents"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "consent_records" ADD CONSTRAINT "consent_records_candidateId_fkey" FOREIGN KEY ("candidateId") REFERENCES "candidates"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "consent_records" ADD CONSTRAINT "consent_records_voterId_fkey" FOREIGN KEY ("voterId") REFERENCES "voters"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "consent_records" ADD CONSTRAINT "consent_records_agentId_fkey" FOREIGN KEY ("agentId") REFERENCES "agents"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "geo_nodes" ADD CONSTRAINT "geo_nodes_candidateId_fkey" FOREIGN KEY ("candidateId") REFERENCES "candidates"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "geo_nodes" ADD CONSTRAINT "geo_nodes_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "geo_nodes"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "micro_zones" ADD CONSTRAINT "micro_zones_candidateId_fkey" FOREIGN KEY ("candidateId") REFERENCES "candidates"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "micro_zones" ADD CONSTRAINT "micro_zones_parentSectorId_fkey" FOREIGN KEY ("parentSectorId") REFERENCES "geo_nodes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "booth_historical_results" ADD CONSTRAINT "booth_historical_results_geoNodeId_fkey" FOREIGN KEY ("geoNodeId") REFERENCES "geo_nodes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "opportunity_indexes" ADD CONSTRAINT "opportunity_indexes_candidateId_fkey" FOREIGN KEY ("candidateId") REFERENCES "candidates"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "opportunity_indexes" ADD CONSTRAINT "opportunity_indexes_geoNodeId_fkey" FOREIGN KEY ("geoNodeId") REFERENCES "geo_nodes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "subscriptions" ADD CONSTRAINT "subscriptions_candidateId_fkey" FOREIGN KEY ("candidateId") REFERENCES "candidates"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "plan_feature_values" ADD CONSTRAINT "plan_feature_values_featureId_fkey" FOREIGN KEY ("featureId") REFERENCES "plan_features"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_guardrail_logs" ADD CONSTRAINT "ai_guardrail_logs_candidateId_fkey" FOREIGN KEY ("candidateId") REFERENCES "candidates"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_guardrail_logs" ADD CONSTRAINT "ai_guardrail_logs_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "invoices" ADD CONSTRAINT "invoices_candidateId_fkey" FOREIGN KEY ("candidateId") REFERENCES "candidates"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "invoices" ADD CONSTRAINT "invoices_subscriptionId_fkey" FOREIGN KEY ("subscriptionId") REFERENCES "subscriptions"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "add_ons" ADD CONSTRAINT "add_ons_candidateId_fkey" FOREIGN KEY ("candidateId") REFERENCES "candidates"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "add_ons" ADD CONSTRAINT "add_ons_subscriptionId_fkey" FOREIGN KEY ("subscriptionId") REFERENCES "subscriptions"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "add_ons" ADD CONSTRAINT "add_ons_invoiceId_fkey" FOREIGN KEY ("invoiceId") REFERENCES "invoices"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_credit_logs" ADD CONSTRAINT "ai_credit_logs_candidateId_fkey" FOREIGN KEY ("candidateId") REFERENCES "candidates"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_credit_logs" ADD CONSTRAINT "ai_credit_logs_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_credit_logs" ADD CONSTRAINT "ai_credit_logs_contentId_fkey" FOREIGN KEY ("contentId") REFERENCES "contents"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_candidateId_fkey" FOREIGN KEY ("candidateId") REFERENCES "candidates"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notification_preferences" ADD CONSTRAINT "notification_preferences_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fcm_tokens" ADD CONSTRAINT "fcm_tokens_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_candidateId_fkey" FOREIGN KEY ("candidateId") REFERENCES "candidates"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "agent_checkins" ADD CONSTRAINT "agent_checkins_candidateId_fkey" FOREIGN KEY ("candidateId") REFERENCES "candidates"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "agent_checkins" ADD CONSTRAINT "agent_checkins_agentId_fkey" FOREIGN KEY ("agentId") REFERENCES "agents"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "booth_turnout_reports" ADD CONSTRAINT "booth_turnout_reports_candidateId_fkey" FOREIGN KEY ("candidateId") REFERENCES "candidates"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "area_watches" ADD CONSTRAINT "area_watches_candidateId_fkey" FOREIGN KEY ("candidateId") REFERENCES "candidates"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "area_plans" ADD CONSTRAINT "area_plans_areaWatchId_fkey" FOREIGN KEY ("areaWatchId") REFERENCES "area_watches"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "area_plans" ADD CONSTRAINT "area_plans_candidateId_fkey" FOREIGN KEY ("candidateId") REFERENCES "candidates"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recommendation_feedbacks" ADD CONSTRAINT "recommendation_feedbacks_candidateId_fkey" FOREIGN KEY ("candidateId") REFERENCES "candidates"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "press_releases" ADD CONSTRAINT "press_releases_candidateId_fkey" FOREIGN KEY ("candidateId") REFERENCES "candidates"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "press_clippings" ADD CONSTRAINT "press_clippings_candidateId_fkey" FOREIGN KEY ("candidateId") REFERENCES "candidates"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "expense_ledger" ADD CONSTRAINT "expense_ledger_candidateId_fkey" FOREIGN KEY ("candidateId") REFERENCES "candidates"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "expense_ledger" ADD CONSTRAINT "expense_ledger_createdByUserId_fkey" FOREIGN KEY ("createdByUserId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "whatsapp_messages" ADD CONSTRAINT "whatsapp_messages_candidateId_fkey" FOREIGN KEY ("candidateId") REFERENCES "candidates"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "analytics_snapshots" ADD CONSTRAINT "analytics_snapshots_candidateId_fkey" FOREIGN KEY ("candidateId") REFERENCES "candidates"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "webhook_subscriptions" ADD CONSTRAINT "webhook_subscriptions_candidateId_fkey" FOREIGN KEY ("candidateId") REFERENCES "candidates"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "webhook_delivery_logs" ADD CONSTRAINT "webhook_delivery_logs_webhookSubscriptionId_fkey" FOREIGN KEY ("webhookSubscriptionId") REFERENCES "webhook_subscriptions"("id") ON DELETE CASCADE ON UPDATE CASCADE;
