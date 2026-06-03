# NetaWin — Data Models & Schemas

**Version**: v1  
**Source**: SRS v4.1 · HLD v1.0  
**ORM**: Prisma · **Database**: PostgreSQL (Supabase) with Row-Level Security

---

## Table of Contents

| # | Entity | Module |
|---|---|---|
| 1 | [Party](#1-party) | Tenancy |
| 2 | [Candidate](#2-candidate) | Tenancy |
| 3 | [User](#3-user) | Auth |
| 4 | [RefreshToken](#4-refreshtoken) | Auth |
| 5 | [OtpRecord](#5-otprecord) | Auth |
| 6 | [UserSession](#6-usersession) | Auth |
| 7 | [CandidateDocument](#7-candidatedocument) | Candidate |
| 8 | [Campaign](#8-campaign) | Campaign |
| 9 | [CalendarEvent](#9-calendarevent) | Campaign |
| 10 | [ContentTemplate](#10-contenttemplate) | Content |
| 11 | [Content](#11-content) | Content |
| 12 | [ContentApproval](#12-contentapproval) | Content |
| 13 | [PublishJob](#13-publishjob) | Publishing |
| 14 | [ChannelConfig](#14-channelconfig) | Publishing |
| 15 | [BroadcastList](#15-broadcastlist) | Publishing |
| 16 | [Agent](#16-agent) | Agent/Voter |
| 17 | [AgentTask](#17-agenttask) | Agent/Voter |
| 18 | [Voter](#18-voter) | Agent/Voter |
| 19 | [VoterSurveyResponse](#19-votersurveyresponse) | Agent/Voter |
| 20 | [ConsentRecord](#20-consentrecord) | Consent/DPDP |
| 21 | [GeoNode](#21-geonode) | Geo |
| 22 | [MicroZone](#22-microzone) | Geo |
| 23 | [BoothHistoricalResult](#23-boothhistoricalresult) | Geo |
| 24 | [OpportunityIndex](#24-opportunityindex) | Geo |
| 25 | [Subscription](#25-subscription) | Billing |
| 26 | [Invoice](#26-invoice) | Billing |
| 27 | [AddOn](#27-addon) | Billing |
| 28 | [AiCreditLog](#28-aicreditlog) | AI |
| 29 | [Notification](#29-notification) | Notifications |
| 30 | [NotificationPreference](#30-notificationpreference) | Notifications |
| 31 | [FcmToken](#31-fcmtoken) | Notifications |
| 32 | [AuditLog](#32-auditlog) | Audit |

---

## Multi-Tenancy Design

```
Party (optional top-level)
  └── Candidate  ←── primary RLS boundary
        ├── Users, Campaigns, Content, PublishJobs
        ├── Agents, Voters, ConsentRecords
        ├── Subscription, Invoices, AddOns
        └── AuditLogs, Notifications
```

Every sensitive table carries a `candidate_id UUID NOT NULL` foreign key.  
Postgres RLS policy applied at DB level:

```sql
CREATE POLICY candidate_isolation ON voters
  USING (candidate_id = current_setting('app.current_candidate_id')::uuid);
```

---

## Enums Reference

```
UserRole           SUPER_ADMIN | PARTY_ADMIN | CANDIDATE | CAMPAIGN_MANAGER | FIELD_AGENT | VIEWER
TenantType         PARTY | CANDIDATE | INSTITUTION
ElectionType       GRAM_PANCHAYAT | BLOCK_PANCHAYAT | ZILA_PARISHAD | MUNICIPAL
                   | VIDHAN_SABHA | LOK_SABHA | INSTITUTIONAL
PlanTier           PLAN_1 | PLAN_2 | PLAN_3 | PLAN_4 | PLAN_5
                   | PROFILE_BUILDER | DORMANT
SubscriptionStatus TRIALING | ACTIVE | PAST_DUE | SUSPENDED | CANCELLED
PublishChannel     FACEBOOK | INSTAGRAM | YOUTUBE | WHATSAPP | TELEGRAM | TWITTER
                   | KOO | SHARECHAT | LINKEDIN | SMS | ROBOCALL | EMAIL
                   | GOOGLE_BUSINESS | FIREBASE_PUSH | QR_CAMPAIGN
PublishStatus      DRAFT | APPROVED | SCHEDULED | PUBLISHING | PUBLISHED | FAILED | CANCELLED
ContentType        TEXT | IMAGE | VIDEO | AUDIO | DOCUMENT | CAROUSEL | POLL
ContentStatus      DRAFT | PENDING_APPROVAL | APPROVED | REJECTED | ARCHIVED
CampaignStatus     PLANNING | ACTIVE | PAUSED | COMPLETED | ARCHIVED
CalendarEventType  MILESTONE | RALLY | DOOR_TO_DOOR | TASK | SILENT_PERIOD | POLLING_DAY
AgentLevel         DISTRICT_INCHARGE | AREA_COORDINATOR | BOOTH_AGENT | VOLUNTEER
VoterSupport       CONFIRMED_SUPPORTER | LIKELY_SUPPORTER | SWING
                   | LIKELY_OPPOSITION | OPPOSITION | UNKNOWN
ConsentType        DATA_PROCESSING | WHATSAPP | SMS | SURVEY | ALL
ConsentMethod      VERBAL | WRITTEN | DIGITAL_CHECKBOX | OTP_VERIFIED
GeoLevel           COUNTRY | STATE | DISTRICT | CONSTITUENCY | SECTOR | BOOTH | MICRO_ZONE
OppTier            HOT | WARM | COLD | NEUTRAL
NotifType          PUBLISH_SUCCESS | PUBLISH_FAILED | AI_CREDIT_LOW | SUBSCRIPTION_EXPIRING
                   | AGENT_TASK_OVERDUE | BOOTH_TURNOUT_ALERT | IMPORT_COMPLETE
                   | IMPORT_FAILED | SYSTEM
TaskType           DOOR_TO_DOOR | VOTER_CONTACT | BOOTH_DUTY | MATERIAL_DISTRIBUTION
                   | SURVEY | OTHER
TaskStatus         PENDING | IN_PROGRESS | COMPLETED | CANCELLED | OVERDUE
DocumentType       AFFIDAVIT | NOMINATION | ASSET_DECLARATION | MANIFESTO | OTHER
InvoiceStatus      DRAFT | OPEN | PAID | VOID | OVERDUE
AddonType          AI_TEXT_PACK | AI_IMAGE_PACK | SMS_PACK | ROBOCALL_PACK | SOCIAL_ACCOUNT
AiModel            GROQ_LLAMA | GPT4O_MINI | CLAUDE_HAIKU | CLAUDE_SONNET | STABILITY_AI
AiGenerationType   TEXT | SPEECH | IMAGE | TRANSLATION
```

---

## 1. Party

Top-level optional tenant. One party owns many candidates.

### Fields

| Field | Type | Required | Constraints | Notes |
|---|---|---|---|---|
| `id` | UUID | ✓ | PK, auto-gen | |
| `name` | String | ✓ | 3–200 chars, unique | Party full name |
| `slug` | String | ✓ | 3–60 chars, unique, `^[a-z0-9-]+$` | URL-safe identifier |
| `logoUrl` | String | — | valid URL, max 500 | Cloudflare R2 URL |
| `symbol` | String | — | max 500 | Party election symbol image URL |
| `primaryColor` | String | — | `^#[0-9A-Fa-f]{6}$` | Brand hex color |
| `secondaryColor` | String | — | `^#[0-9A-Fa-f]{6}$` | |
| `websiteUrl` | String | — | valid URL | |
| `isActive` | Boolean | ✓ | default `true` | |
| `createdAt` | Timestamp | ✓ | auto | |
| `updatedAt` | Timestamp | ✓ | auto-update | |

### Relationships

- `candidates` → `Candidate[]` (one-to-many)
- `users` → `User[]` (party-level PARTY_ADMIN users)

### Indexes

```sql
UNIQUE idx_parties_slug (slug)
```

### Example Records

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440001",
  "name": "Janata Seva Party",
  "slug": "janata-seva-party",
  "logoUrl": "https://r2.netawin.com/parties/550e8400/logo.png",
  "primaryColor": "#FF6B35",
  "secondaryColor": "#1B4F72",
  "isActive": true,
  "createdAt": "2026-01-01T00:00:00.000Z",
  "updatedAt": "2026-05-01T00:00:00.000Z"
}
```

---

## 2. Candidate

Primary operational tenant unit. All data is scoped to a candidate via RLS.

### Fields

| Field | Type | Required | Constraints | Notes |
|---|---|---|---|---|
| `id` | UUID | ✓ | PK, auto-gen | |
| `partyId` | UUID | — | FK → Party | Null for independents |
| `name` | String | ✓ | 2–200 chars | Full candidate name |
| `slug` | String | ✓ | 3–60 chars, unique, `^[a-z0-9-]+$` | URL → microsite |
| `electionType` | ElectionType | ✓ | enum | |
| `constituency` | String | ✓ | 2–200 chars | |
| `state` | String | ✓ | 2–100 chars | |
| `district` | String | — | 2–100 chars | |
| `photoUrl` | String | — | valid URL | R2 URL |
| `bio` | String | — | max 2000 chars | |
| `manifesto` | String | — | max 10000 chars | |
| `primaryColor` | String | — | hex, `^#[0-9A-Fa-f]{6}$` | Brand kit |
| `secondaryColor` | String | — | hex | |
| `websiteUrl` | String | — | valid URL | |
| `isLongTerm` | Boolean | ✓ | default `false` | Long-term aspirant (not tied to one election) |
| `electionDate` | Date | — | future date (for short_term) | |
| `isActive` | Boolean | ✓ | default `true` | |
| `kycVerified` | Boolean | ✓ | default `false` | KYC via Digio/HyperVerge |
| `createdAt` | Timestamp | ✓ | auto | |
| `updatedAt` | Timestamp | ✓ | auto-update | |
| `deletedAt` | Timestamp | — | soft delete | |

### Relationships

- `party` → `Party?`
- `users` → `User[]`
- `campaigns` → `Campaign[]`
- `content` → `Content[]`
- `publishJobs` → `PublishJob[]`
- `agents` → `Agent[]`
- `voters` → `Voter[]`
- `subscription` → `Subscription?`
- `channelConfigs` → `ChannelConfig[]`
- `documents` → `CandidateDocument[]`
- `geoNodes` → `GeoNode[]`
- `auditLogs` → `AuditLog[]`

### Indexes

```sql
UNIQUE idx_candidates_slug (slug)
INDEX idx_candidates_party_id (party_id)
INDEX idx_candidates_election_type (election_type)
INDEX idx_candidates_state (state)
INDEX idx_candidates_active (is_active) WHERE is_active = true
```

### Example Records

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440002",
  "partyId": "550e8400-e29b-41d4-a716-446655440001",
  "name": "Ramesh Kumar Gupta",
  "slug": "ramesh-kumar-lucknow-west",
  "electionType": "VIDHAN_SABHA",
  "constituency": "Lucknow West",
  "state": "Uttar Pradesh",
  "district": "Lucknow",
  "photoUrl": "https://r2.netawin.com/candidates/550e8400/photo.jpg",
  "bio": "15 साल का अनुभव, शिक्षा और रोजगार मेरी प्राथमिकता",
  "primaryColor": "#FF6B35",
  "secondaryColor": "#1B4F72",
  "isLongTerm": false,
  "electionDate": "2027-02-15",
  "isActive": true,
  "kycVerified": true,
  "createdAt": "2026-01-15T08:00:00.000Z",
  "updatedAt": "2026-05-20T12:00:00.000Z"
}
```

---

## 3. User

Platform user within a candidate tenant.

### Fields

| Field | Type | Required | Constraints | Notes |
|---|---|---|---|---|
| `id` | UUID | ✓ | PK, auto-gen | |
| `candidateId` | UUID | ✓ | FK → Candidate, NOT NULL | RLS anchor |
| `partyId` | UUID | — | FK → Party | Only for PARTY_ADMIN |
| `supabaseUid` | String | — | unique, max 36 | Supabase Auth UID |
| `email` | String | ✓ | unique, valid email, lowercase | |
| `phone` | String | — | E.164 format, `^\+91[6-9]\d{9}$` | Indian mobile |
| `fullName` | String | ✓ | 2–200 chars | |
| `role` | UserRole | ✓ | enum, default `FIELD_AGENT` | |
| `avatarUrl` | String | — | valid URL | R2 URL |
| `designation` | String | — | max 100 chars | Job title within team |
| `areaAssignment` | String | — | max 200 chars | Zone/sector assigned |
| `twoFactorEnabled` | Boolean | ✓ | default `false` | TOTP 2FA |
| `twoFactorSecret` | String | — | encrypted, max 256 | Never returned in API |
| `isActive` | Boolean | ✓ | default `true` | |
| `lastLoginAt` | Timestamp | — | | |
| `createdAt` | Timestamp | ✓ | auto | |
| `updatedAt` | Timestamp | ✓ | auto-update | |

### Relationships

- `candidate` → `Candidate`
- `party` → `Party?`
- `refreshTokens` → `RefreshToken[]`
- `sessions` → `UserSession[]`
- `auditLogs` → `AuditLog[]`
- `notifications` → `Notification[]`

### Indexes

```sql
UNIQUE idx_users_email (email)
UNIQUE idx_users_supabase_uid (supabase_uid)
INDEX idx_users_candidate_id (candidate_id)
INDEX idx_users_role (candidate_id, role)
```

### Validation Rules

- `email`: RFC 5322, lowercase, max 254 chars
- `phone`: E.164 format, must be Indian number (`+91` prefix, 6-9 as 3rd digit)
- `role`: Only `CANDIDATE` or `PARTY_ADMIN` can assign `PARTY_ADMIN`; only `SUPER_ADMIN` can assign `SUPER_ADMIN`

### Example Records

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440010",
  "candidateId": "550e8400-e29b-41d4-a716-446655440002",
  "email": "ramesh@netawin.com",
  "phone": "+919876543210",
  "fullName": "Ramesh Kumar Gupta",
  "role": "CANDIDATE",
  "designation": "Candidate",
  "twoFactorEnabled": true,
  "isActive": true,
  "lastLoginAt": "2026-05-24T08:00:00.000Z",
  "createdAt": "2026-01-15T08:00:00.000Z"
}
```

---

## 4. RefreshToken

Rotating refresh tokens with family-based revocation.

### Fields

| Field | Type | Required | Constraints | Notes |
|---|---|---|---|---|
| `id` | UUID | ✓ | PK | |
| `userId` | UUID | ✓ | FK → User | |
| `tokenHash` | String | ✓ | SHA-256 hash, unique | Never store raw token |
| `family` | UUID | ✓ | Groups tokens for rotation; revoke family on reuse | |
| `isUsed` | Boolean | ✓ | default `false` | Mark used on rotation |
| `isRevoked` | Boolean | ✓ | default `false` | |
| `ipAddress` | String | — | max 45 | IPv4 or IPv6 |
| `userAgent` | String | — | max 512 | |
| `expiresAt` | Timestamp | ✓ | now + 7 days | |
| `createdAt` | Timestamp | ✓ | auto | |

### Indexes

```sql
UNIQUE idx_refresh_tokens_hash (token_hash)
INDEX idx_refresh_tokens_user_id (user_id)
INDEX idx_refresh_tokens_family (family)
INDEX idx_refresh_tokens_expires_at (expires_at)  -- for cleanup job
```

### Notes

Token rotation: on use, `isUsed = true` and new token created in same family. If used token is presented again, entire family is revoked (theft detection).

---

## 5. OtpRecord

OTP records for SMS/WhatsApp login and verification.

### Fields

| Field | Type | Required | Constraints | Notes |
|---|---|---|---|---|
| `id` | UUID | ✓ | PK | |
| `phone` | String | ✓ | E.164 format | |
| `otpHash` | String | ✓ | SHA-256 of 6-digit OTP | |
| `purpose` | String | ✓ | `LOGIN|REGISTER|RESET_PASSWORD|VERIFY` | |
| `attempts` | Int | ✓ | default `0`, max `5` | Brute-force protection |
| `isUsed` | Boolean | ✓ | default `false` | |
| `expiresAt` | Timestamp | ✓ | now + 5 min | |
| `createdAt` | Timestamp | ✓ | auto | |

### Indexes

```sql
INDEX idx_otp_phone_purpose (phone, purpose, is_used)
INDEX idx_otp_expires_at (expires_at)  -- for cleanup
```

---

## 6. UserSession

Active browser/device sessions.

### Fields

| Field | Type | Required | Constraints | Notes |
|---|---|---|---|---|
| `id` | UUID | ✓ | PK | |
| `userId` | UUID | ✓ | FK → User | |
| `ipAddress` | String | ✓ | max 45 | |
| `userAgent` | String | ✓ | max 512 | |
| `deviceName` | String | — | max 200 | Derived from UA |
| `lastActiveAt` | Timestamp | ✓ | updated on each request | |
| `expiresAt` | Timestamp | ✓ | | |
| `createdAt` | Timestamp | ✓ | auto | |

### Indexes

```sql
INDEX idx_sessions_user_id (user_id)
INDEX idx_sessions_expires_at (expires_at)
```

---

## 7. CandidateDocument

Campaign-related documents (affidavit, nomination, etc.)

### Fields

| Field | Type | Required | Constraints | Notes |
|---|---|---|---|---|
| `id` | UUID | ✓ | PK | |
| `candidateId` | UUID | ✓ | FK → Candidate | RLS |
| `name` | String | ✓ | 2–200 chars | Human-readable name |
| `type` | DocumentType | ✓ | enum | |
| `url` | String | ✓ | valid URL, R2 path | |
| `sizeBytes` | Int | ✓ | positive | |
| `mimeType` | String | ✓ | max 100 | e.g. `application/pdf` |
| `isPublic` | Boolean | ✓ | default `false` | Show on microsite |
| `uploadedAt` | Timestamp | ✓ | auto | |
| `deletedAt` | Timestamp | — | soft delete | |

### Indexes

```sql
INDEX idx_documents_candidate_id (candidate_id)
INDEX idx_documents_type (candidate_id, type)
```

---

## 8. Campaign

Campaign workspace tied to a candidate.

### Fields

| Field | Type | Required | Constraints | Notes |
|---|---|---|---|---|
| `id` | UUID | ✓ | PK | |
| `candidateId` | UUID | ✓ | FK → Candidate | RLS |
| `title` | String | ✓ | 3–200 chars | |
| `description` | String | — | max 2000 chars | |
| `status` | CampaignStatus | ✓ | enum, default `PLANNING` | |
| `startDate` | Timestamp | — | must be ≤ endDate | |
| `endDate` | Timestamp | — | must be ≥ startDate | |
| `electionDate` | Timestamp | — | | Anchors the timeline |
| `budget` | Decimal(12,2) | — | positive | INR |
| `tags` | String[] | ✓ | default `[]`, each tag max 50 chars | |
| `metadata` | JSON | — | | Arbitrary extra data |
| `createdAt` | Timestamp | ✓ | auto | |
| `updatedAt` | Timestamp | ✓ | auto-update | |
| `deletedAt` | Timestamp | — | soft delete | |

### Relationships

- `candidate` → `Candidate`
- `calendarEvents` → `CalendarEvent[]`
- `content` → `Content[]`

### Indexes

```sql
INDEX idx_campaigns_candidate_id (candidate_id)
INDEX idx_campaigns_status (candidate_id, status)
INDEX idx_campaigns_dates (start_date, end_date)
```

### Validation Rules

- `title`: 3–200 chars, required
- `startDate < endDate` (checked at application layer)
- `budget`: `> 0` if provided

### Example Records

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440020",
  "candidateId": "550e8400-e29b-41d4-a716-446655440002",
  "title": "Diwali Outreach 2026",
  "description": "Festival greetings + manifesto push across all digital channels",
  "status": "ACTIVE",
  "startDate": "2026-10-01T00:00:00.000Z",
  "endDate": "2026-10-25T00:00:00.000Z",
  "electionDate": "2027-02-15T00:00:00.000Z",
  "budget": 50000.00,
  "tags": ["festival", "manifesto", "digital"],
  "createdAt": "2026-09-15T10:00:00.000Z"
}
```

---

## 9. CalendarEvent

Campaign events — rallies, milestones, tasks, silent periods.

### Fields

| Field | Type | Required | Constraints | Notes |
|---|---|---|---|---|
| `id` | UUID | ✓ | PK | |
| `candidateId` | UUID | ✓ | FK → Candidate | RLS |
| `campaignId` | UUID | — | FK → Campaign | |
| `type` | CalendarEventType | ✓ | enum | |
| `title` | String | ✓ | 3–200 chars | |
| `description` | String | — | max 2000 | |
| `date` | Timestamp | ✓ | | Event date/time |
| `endDate` | Timestamp | — | ≥ date | For multi-day events |
| `venue` | String | — | max 500 | For rallies |
| `geoLat` | Decimal(10,7) | — | -90 to 90 | |
| `geoLng` | Decimal(10,7) | — | -180 to 180 | |
| `crowdEstimate` | Int | — | positive | For rallies |
| `status` | String | ✓ | `PENDING|CONFIRMED|COMPLETED|CANCELLED`, default `PENDING` | |
| `assignedUserIds` | String[] | ✓ | default `[]` | User IDs responsible |
| `reminderSentAt` | Timestamp | — | | When auto-reminder was sent |
| `createdAt` | Timestamp | ✓ | auto | |
| `updatedAt` | Timestamp | ✓ | auto-update | |

### Indexes

```sql
INDEX idx_calendar_candidate_id (candidate_id)
INDEX idx_calendar_campaign_id (campaign_id)
INDEX idx_calendar_date (candidate_id, date)
INDEX idx_calendar_type (candidate_id, type)
```

---

## 10. ContentTemplate

Reusable branded content templates (party / platform level).

### Fields

| Field | Type | Required | Constraints | Notes |
|---|---|---|---|---|
| `id` | UUID | ✓ | PK | |
| `candidateId` | UUID | — | FK → Candidate | Null = platform template |
| `partyId` | UUID | — | FK → Party | Null = candidate template |
| `name` | String | ✓ | 3–200 chars | |
| `type` | ContentType | ✓ | enum | |
| `channel` | PublishChannel | — | enum | Target channel (null = universal) |
| `body` | String | — | max 10000 | Template body with `{{variables}}` |
| `thumbnailUrl` | String | — | valid URL | Preview image |
| `variables` | JSON | ✓ | default `{}` | `{ "name": "string", "date": "date" }` |
| `language` | String | ✓ | ISO 639-1, default `hi` | |
| `isPlatform` | Boolean | ✓ | default `false` | Platform-provided template |
| `usageCount` | Int | ✓ | default `0` | |
| `createdAt` | Timestamp | ✓ | auto | |
| `updatedAt` | Timestamp | ✓ | auto-update | |

### Indexes

```sql
INDEX idx_templates_candidate_id (candidate_id)
INDEX idx_templates_party_id (party_id)
INDEX idx_templates_type_channel (type, channel)
INDEX idx_templates_platform (is_platform) WHERE is_platform = true
```

---

## 11. Content

Content library — posts, images, videos, documents, carousels.

### Fields

| Field | Type | Required | Constraints | Notes |
|---|---|---|---|---|
| `id` | UUID | ✓ | PK | |
| `candidateId` | UUID | ✓ | FK → Candidate | RLS |
| `campaignId` | UUID | — | FK → Campaign | |
| `templateId` | UUID | — | FK → ContentTemplate | |
| `type` | ContentType | ✓ | enum | |
| `status` | ContentStatus | ✓ | enum, default `DRAFT` | |
| `title` | String | — | max 300 chars | |
| `body` | String | — | max 10000 chars | Main text content |
| `mediaUrls` | String[] | ✓ | default `[]`, max 10, each valid URL | R2 URLs |
| `thumbnailUrl` | String | — | valid URL | Poster/thumbnail |
| `language` | String | ✓ | ISO 639-1, default `hi` | |
| `tags` | String[] | ✓ | default `[]`, each max 50 chars | |
| `aiGenerated` | Boolean | ✓ | default `false` | |
| `aiModel` | AiModel | — | enum | Which model generated |
| `aiPrompt` | String | — | max 2000 | Original prompt (stored for audit) |
| `isWatermarked` | Boolean | ✓ | default `false` | DeepFake watermark applied |
| `approvalRequired` | Boolean | ✓ | default `false` | Based on role hierarchy |
| `metadata` | JSON | — | | Platform-specific options |
| `createdByUserId` | UUID | ✓ | FK → User | |
| `createdAt` | Timestamp | ✓ | auto | |
| `updatedAt` | Timestamp | ✓ | auto-update | |
| `deletedAt` | Timestamp | — | soft delete | |

### Relationships

- `candidate` → `Candidate`
- `campaign` → `Campaign?`
- `template` → `ContentTemplate?`
- `approvals` → `ContentApproval[]`
- `publishJobs` → `PublishJob[]`

### Indexes

```sql
INDEX idx_content_candidate_id (candidate_id)
INDEX idx_content_campaign_id (campaign_id)
INDEX idx_content_type (candidate_id, type)
INDEX idx_content_status (candidate_id, status)
INDEX idx_content_language (candidate_id, language)
INDEX idx_content_created_at (candidate_id, created_at DESC)
INDEX idx_content_ai_generated (candidate_id, ai_generated) WHERE ai_generated = true
```

### Validation Rules

- `body`: required when `type = TEXT`, max 10000 chars
- `mediaUrls`: required (min 1) when `type IN (IMAGE, VIDEO, CAROUSEL)`
- `language`: must be one of 16 supported Indian language codes

### Example Records

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440030",
  "candidateId": "550e8400-e29b-41d4-a716-446655440002",
  "campaignId": "550e8400-e29b-41d4-a716-446655440020",
  "type": "IMAGE",
  "status": "APPROVED",
  "title": "दीवाली शुभकामना पोस्ट",
  "body": "इस दीवाली, रोशनी की तरह हमारा क्षेत्र भी रोशन होगा।",
  "mediaUrls": ["https://r2.netawin.com/content/550e8400/diwali-card.jpg"],
  "language": "hi",
  "tags": ["diwali", "festival", "greetings"],
  "aiGenerated": true,
  "aiModel": "GROQ_LLAMA",
  "isWatermarked": false,
  "createdAt": "2026-10-15T09:00:00.000Z"
}
```

---

## 12. ContentApproval

Approval workflow records for content.

### Fields

| Field | Type | Required | Constraints | Notes |
|---|---|---|---|---|
| `id` | UUID | ✓ | PK | |
| `candidateId` | UUID | ✓ | FK → Candidate | RLS |
| `contentId` | UUID | ✓ | FK → Content | |
| `reviewerId` | UUID | ✓ | FK → User | Who approved/rejected |
| `action` | String | ✓ | `APPROVED|REJECTED|REVISION_REQUESTED` | |
| `comment` | String | — | max 1000 | Reviewer notes |
| `reviewedAt` | Timestamp | ✓ | auto | |

### Indexes

```sql
INDEX idx_approvals_content_id (content_id)
INDEX idx_approvals_candidate_id (candidate_id)
INDEX idx_approvals_reviewer_id (reviewer_id)
```

---

## 13. PublishJob

One publish job per content per channel.

### Fields

| Field | Type | Required | Constraints | Notes |
|---|---|---|---|---|
| `id` | UUID | ✓ | PK | |
| `candidateId` | UUID | ✓ | FK → Candidate | RLS |
| `contentId` | UUID | ✓ | FK → Content | |
| `channel` | PublishChannel | ✓ | enum | |
| `status` | PublishStatus | ✓ | enum, default `DRAFT` | |
| `scheduledAt` | Timestamp | — | must be future | |
| `publishedAt` | Timestamp | — | | Set on success |
| `externalId` | String | — | max 200 | Facebook post ID, YouTube video ID, etc. |
| `externalUrl` | String | — | valid URL | Link to published post |
| `channelOptions` | JSON | — | | Platform-specific options (page ID, broadcast list, etc.) |
| `errorMessage` | String | — | max 1000 | Last error from channel API |
| `retryCount` | Int | ✓ | default `0`, max `3` | |
| `nextRetryAt` | Timestamp | — | | Exponential backoff |
| `reach` | Int | — | positive | Synced from channel analytics |
| `impressions` | Int | — | positive | |
| `engagement` | Int | — | positive | |
| `analyticsUpdatedAt` | Timestamp | — | | Last analytics sync |
| `createdAt` | Timestamp | ✓ | auto | |
| `updatedAt` | Timestamp | ✓ | auto-update | |

### Relationships

- `candidate` → `Candidate`
- `content` → `Content`

### Indexes

```sql
INDEX idx_jobs_candidate_id (candidate_id)
INDEX idx_jobs_content_id (content_id)
INDEX idx_jobs_status (candidate_id, status)
INDEX idx_jobs_channel (candidate_id, channel)
INDEX idx_jobs_scheduled_at (scheduled_at) WHERE status = 'SCHEDULED'
INDEX idx_jobs_retry (next_retry_at) WHERE status = 'FAILED' AND retry_count < 3
```

### State Machine

```
DRAFT → APPROVED → SCHEDULED → PUBLISHING → PUBLISHED
                             ↓
                           FAILED → (retry) → SCHEDULED
                SCHEDULED → CANCELLED
```

---

## 14. ChannelConfig

OAuth tokens and API keys per channel per candidate.

### Fields

| Field | Type | Required | Constraints | Notes |
|---|---|---|---|---|
| `id` | UUID | ✓ | PK | |
| `candidateId` | UUID | ✓ | FK → Candidate | RLS |
| `channel` | PublishChannel | ✓ | enum | |
| `accessToken` | String | — | encrypted at rest | |
| `refreshToken` | String | — | encrypted at rest | |
| `expiresAt` | Timestamp | — | | Token expiry |
| `accountId` | String | — | max 200 | Page ID, channel ID, etc. |
| `accountName` | String | — | max 200 | Display name of connected account |
| `accountUrl` | String | — | valid URL | Link to page/profile |
| `metadata` | JSON | — | | API key configs, webhook IDs, etc. |
| `isActive` | Boolean | ✓ | default `true` | |
| `connectedAt` | Timestamp | ✓ | auto | |
| `updatedAt` | Timestamp | ✓ | auto-update | |

### Indexes

```sql
UNIQUE idx_channel_config_candidate_channel (candidate_id, channel)
INDEX idx_channel_config_active (candidate_id, is_active) WHERE is_active = true
INDEX idx_channel_config_expires (expires_at) WHERE expires_at IS NOT NULL
```

### Notes

`accessToken` and `refreshToken` are encrypted using AES-256-GCM before storage.

---

## 15. BroadcastList

WhatsApp broadcast segmentation lists.

### Fields

| Field | Type | Required | Constraints | Notes |
|---|---|---|---|---|
| `id` | UUID | ✓ | PK | |
| `candidateId` | UUID | ✓ | FK → Candidate | RLS |
| `name` | String | ✓ | 2–200 chars | |
| `description` | String | — | max 500 | |
| `filters` | JSON | ✓ | default `{}` | `{ boothNumbers: [], agentIds: [], tags: [] }` |
| `memberCount` | Int | ✓ | default `0` | Auto-computed |
| `createdAt` | Timestamp | ✓ | auto | |
| `updatedAt` | Timestamp | ✓ | auto-update | |

---

## 16. Agent

Field agents — District Incharge → Area Coordinator → Booth Agent → Volunteer.

### Fields

| Field | Type | Required | Constraints | Notes |
|---|---|---|---|---|
| `id` | UUID | ✓ | PK | |
| `candidateId` | UUID | ✓ | FK → Candidate | RLS |
| `supervisorId` | UUID | — | FK → Agent (self-join) | For hierarchy |
| `userId` | UUID | — | FK → User | If agent has app login |
| `name` | String | ✓ | 2–200 chars | |
| `phone` | String | ✓ | E.164 format | |
| `email` | String | — | valid email | |
| `level` | AgentLevel | ✓ | enum, default `BOOTH_AGENT` | |
| `zone` | String | — | max 200 | Geographic assignment |
| `boothNumbers` | String[] | ✓ | default `[]` | Assigned booth numbers |
| `isActive` | Boolean | ✓ | default `true` | |
| `lastActiveAt` | Timestamp | — | | Last app activity |
| `createdAt` | Timestamp | ✓ | auto | |
| `updatedAt` | Timestamp | ✓ | auto-update | |
| `deletedAt` | Timestamp | — | soft delete | |

### Relationships

- `candidate` → `Candidate`
- `supervisor` → `Agent?` (self-referential)
- `subordinates` → `Agent[]`
- `voters` → `Voter[]`
- `tasks` → `AgentTask[]`

### Indexes

```sql
INDEX idx_agents_candidate_id (candidate_id)
INDEX idx_agents_supervisor_id (supervisor_id)
INDEX idx_agents_zone (candidate_id, zone)
INDEX idx_agents_level (candidate_id, level)
INDEX idx_agents_active (candidate_id, is_active) WHERE is_active = true
```

### Example Records

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440040",
  "candidateId": "550e8400-e29b-41d4-a716-446655440002",
  "supervisorId": null,
  "name": "Vijay Yadav",
  "phone": "+919876543211",
  "level": "AREA_COORDINATOR",
  "zone": "Hazratganj, Lucknow West",
  "boothNumbers": ["201", "202", "203", "204"],
  "isActive": true,
  "createdAt": "2026-02-01T10:00:00.000Z"
}
```

---

## 17. AgentTask

Tasks assigned to agents.

### Fields

| Field | Type | Required | Constraints | Notes |
|---|---|---|---|---|
| `id` | UUID | ✓ | PK | |
| `candidateId` | UUID | ✓ | FK → Candidate | RLS |
| `agentId` | UUID | ✓ | FK → Agent | |
| `assignedByUserId` | UUID | ✓ | FK → User | |
| `type` | TaskType | ✓ | enum | |
| `title` | String | ✓ | 3–200 chars | |
| `description` | String | — | max 2000 | |
| `boothNumber` | String | — | max 10 | Relevant booth |
| `status` | TaskStatus | ✓ | enum, default `PENDING` | |
| `dueDate` | Timestamp | — | | |
| `completedAt` | Timestamp | — | | Set when COMPLETED |
| `completionNote` | String | — | max 1000 | Agent's note on completion |
| `geoLocation` | JSON | — | `{ lat, lng }` | GPS at completion |
| `createdAt` | Timestamp | ✓ | auto | |
| `updatedAt` | Timestamp | ✓ | auto-update | |

### Indexes

```sql
INDEX idx_tasks_agent_id (agent_id)
INDEX idx_tasks_candidate_id (candidate_id)
INDEX idx_tasks_status (candidate_id, status)
INDEX idx_tasks_due_date (candidate_id, due_date)
```

---

## 18. Voter

Voter CRM — strictly tenant-isolated via RLS.

### Fields

| Field | Type | Required | Constraints | Notes |
|---|---|---|---|---|
| `id` | UUID | ✓ | PK | |
| `candidateId` | UUID | ✓ | FK → Candidate | RLS |
| `agentId` | UUID | — | FK → Agent | Assigned field agent |
| `name` | String | ✓ | 2–200 chars | |
| `phone` | String | — | E.164 format | |
| `alternatePhone` | String | — | E.164 format | |
| `epicId` | String | — | unique per candidate, max 20 | Electoral Photo ID Card |
| `boothNumber` | String | — | max 10 | |
| `address` | String | — | max 500 | |
| `age` | Int | — | 18–120 | |
| `gender` | String | — | `M|F|OTHER` | |
| `supportStatus` | VoterSupport | ✓ | enum, default `UNKNOWN` | |
| `isSupporter` | Boolean | — | | Derived shorthand |
| `consentGiven` | Boolean | ✓ | default `false` | DPDP Act consent |
| `tags` | String[] | ✓ | default `[]` | `["vehicle_voter", "first_time_voter"]` |
| `surveyResponse` | JSON | — | | Latest survey answers |
| `lastContactAt` | Timestamp | — | | Last outreach |
| `lastContactType` | String | — | `DOOR_TO_DOOR|PHONE|WHATSAPP|SMS` | |
| `notes` | String | — | max 2000 | |
| `createdAt` | Timestamp | ✓ | auto | |
| `updatedAt` | Timestamp | ✓ | auto-update | |
| `deletedAt` | Timestamp | — | soft delete | DPDP erasure request |

### Relationships

- `candidate` → `Candidate`
- `agent` → `Agent?`
- `surveyResponses` → `VoterSurveyResponse[]`
- `consentRecords` → `ConsentRecord[]`

### Indexes

```sql
INDEX idx_voters_candidate_id (candidate_id)
INDEX idx_voters_agent_id (agent_id)
INDEX idx_voters_booth_number (candidate_id, booth_number)
INDEX idx_voters_support_status (candidate_id, support_status)
INDEX idx_voters_epic_id (candidate_id, epic_id)
INDEX idx_voters_phone (candidate_id, phone)
INDEX idx_voters_consent (candidate_id, consent_given)
```

### Validation Rules

- `epicId` format: `{STATE}/{AC}/{PART}/{SERIAL}` (validated via regex `^[A-Z]{2}/\d{2}/\d{3}/\d{6}$`)
- `phone` must be unique per candidate (prevents duplicate entries)
- If `consentGiven = false`, phone and epicId may still be stored but cannot be used for outbound messaging

### Example Records

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440050",
  "candidateId": "550e8400-e29b-41d4-a716-446655440002",
  "agentId": "550e8400-e29b-41d4-a716-446655440040",
  "name": "Sanjay Mishra",
  "phone": "+919876543212",
  "epicId": "UP/01/234/567890",
  "boothNumber": "201",
  "address": "H-45, Sector 7, Lucknow",
  "age": 42,
  "gender": "M",
  "supportStatus": "CONFIRMED_SUPPORTER",
  "isSupporter": true,
  "consentGiven": true,
  "tags": ["confirmed_supporter", "vehicle_voter"],
  "lastContactAt": "2026-05-23T15:00:00.000Z",
  "lastContactType": "DOOR_TO_DOOR",
  "createdAt": "2026-03-01T10:00:00.000Z"
}
```

---

## 19. VoterSurveyResponse

Survey/poll responses collected from voters.

### Fields

| Field | Type | Required | Constraints | Notes |
|---|---|---|---|---|
| `id` | UUID | ✓ | PK | |
| `candidateId` | UUID | ✓ | FK → Candidate | RLS |
| `voterId` | UUID | ✓ | FK → Voter | |
| `agentId` | UUID | — | FK → Agent | Who collected |
| `answers` | JSON | ✓ | | `{ topIssue: "Roads", rateCandidate: 8, ... }` |
| `geoLat` | Decimal(10,7) | — | | GPS at time of survey |
| `geoLng` | Decimal(10,7) | — | | |
| `notes` | String | — | max 2000 | |
| `recordedAt` | Timestamp | ✓ | auto | |

### Indexes

```sql
INDEX idx_surveys_candidate_id (candidate_id)
INDEX idx_surveys_voter_id (voter_id)
INDEX idx_surveys_agent_id (agent_id)
INDEX idx_surveys_recorded_at (candidate_id, recorded_at DESC)
```

---

## 20. ConsentRecord

DPDP Act (India) consent records.

### Fields

| Field | Type | Required | Constraints | Notes |
|---|---|---|---|---|
| `id` | UUID | ✓ | PK | |
| `candidateId` | UUID | ✓ | FK → Candidate | RLS |
| `voterId` | UUID | ✓ | FK → Voter | |
| `agentId` | UUID | — | FK → Agent | Who recorded |
| `consentType` | ConsentType | ✓ | enum | |
| `method` | ConsentMethod | ✓ | enum | |
| `language` | String | ✓ | ISO 639-1 | Language consent was given in |
| `status` | String | ✓ | `ACTIVE|WITHDRAWN|EXPIRED`, default `ACTIVE` | |
| `geoLat` | Decimal(10,7) | — | | GPS at time of consent |
| `geoLng` | Decimal(10,7) | — | | |
| `recordedAt` | Timestamp | ✓ | auto | |
| `expiresAt` | Timestamp | ✓ | recordedAt + 1 year | Auto-expire per DPDP |
| `withdrawnAt` | Timestamp | — | | |
| `withdrawalReason` | String | — | max 500 | |

### Indexes

```sql
INDEX idx_consent_candidate_id (candidate_id)
INDEX idx_consent_voter_id (voter_id)
INDEX idx_consent_type_status (voter_id, consent_type, status)
INDEX idx_consent_expires_at (expires_at) WHERE status = 'ACTIVE'
```

### Notes

Per DPDP Act 2023: consent must be free, informed, specific and revocable. Withdrawal must be honoured within 30 days. Data must be deleted on withdrawal if no other legal basis.

---

## 21. GeoNode

Geographic hierarchy tree: Country → State → District → Constituency → Sector → Booth.

### Fields

| Field | Type | Required | Constraints | Notes |
|---|---|---|---|---|
| `id` | UUID | ✓ | PK | |
| `candidateId` | UUID | — | FK → Candidate | Null = shared national data |
| `parentId` | UUID | — | FK → GeoNode (self-join) | Null = root (Country) |
| `level` | GeoLevel | ✓ | enum | |
| `name` | String | ✓ | 2–200 chars | |
| `code` | String | — | max 20 | ISO / ECI code |
| `boothNumber` | String | — | max 10 | Only for BOOTH level |
| `address` | String | — | max 500 | Booth address |
| `estimatedVoters` | Int | — | positive | |
| `geoPolygon` | JSON | — | GeoJSON Polygon | Boundary |
| `centroidLat` | Decimal(10,7) | — | | |
| `centroidLng` | Decimal(10,7) | — | | |
| `createdAt` | Timestamp | ✓ | auto | |

### Indexes

```sql
INDEX idx_geo_parent_id (parent_id)
INDEX idx_geo_candidate_id (candidate_id)
INDEX idx_geo_level (level)
INDEX idx_geo_booth_number (candidate_id, booth_number) WHERE level = 'BOOTH'
```

---

## 22. MicroZone

Custom micro-zones (mohalla, colony, building) within sectors.

### Fields

| Field | Type | Required | Constraints | Notes |
|---|---|---|---|---|
| `id` | UUID | ✓ | PK | |
| `candidateId` | UUID | ✓ | FK → Candidate | RLS |
| `parentSectorId` | UUID | ✓ | FK → GeoNode | Must be SECTOR level |
| `name` | String | ✓ | 2–200 chars | |
| `description` | String | — | max 500 | |
| `estimatedHouseholds` | Int | — | positive | |
| `estimatedVoters` | Int | — | positive | |
| `geoPolygon` | JSON | — | GeoJSON Polygon | |
| `createdAt` | Timestamp | ✓ | auto | |

---

## 23. BoothHistoricalResult

Seeded historical election results per booth from public ECI data.

### Fields

| Field | Type | Required | Constraints | Notes |
|---|---|---|---|---|
| `id` | UUID | ✓ | PK | |
| `geoNodeId` | UUID | ✓ | FK → GeoNode (BOOTH level) | |
| `electionYear` | Int | ✓ | 1950–2030 | |
| `electionType` | ElectionType | ✓ | enum | |
| `totalVoters` | Int | — | positive | |
| `turnout` | Decimal(5,2) | — | 0–100 | Percent |
| `results` | JSON | ✓ | `[{ party, candidate, votes, percent }]` | |
| `winner` | String | — | max 200 | Winning candidate name |
| `winnerParty` | String | — | max 200 | |
| `margin` | Int | — | | Votes difference |
| `createdAt` | Timestamp | ✓ | auto | |

### Indexes

```sql
INDEX idx_booth_results_geo_node_id (geo_node_id)
UNIQUE idx_booth_results_node_year_type (geo_node_id, election_year, election_type)
```

---

## 24. OpportunityIndex

Computed opportunity scores for geographic nodes.

### Fields

| Field | Type | Required | Constraints | Notes |
|---|---|---|---|---|
| `id` | UUID | ✓ | PK | |
| `candidateId` | UUID | ✓ | FK → Candidate | RLS |
| `geoNodeId` | UUID | ✓ | FK → GeoNode | |
| `tier` | OppTier | ✓ | enum | HOT / WARM / COLD / NEUTRAL |
| `overallScore` | Decimal(5,2) | ✓ | 0–100 | Composite score |
| `voterDensityScore` | Decimal(5,2) | — | 0–100 | |
| `historicalMarginScore` | Decimal(5,2) | — | 0–100 | |
| `competitorStrengthScore` | Decimal(5,2) | — | 0–100 | (inverted — higher = weaker competitor) |
| `agentCoverageScore` | Decimal(5,2) | — | 0–100 | |
| `supporterRateScore` | Decimal(5,2) | — | 0–100 | |
| `recommendation` | String | — | max 500 | AI-generated action |
| `computedAt` | Timestamp | ✓ | | |

### Indexes

```sql
INDEX idx_opp_candidate_id (candidate_id)
INDEX idx_opp_geo_node_id (candidate_id, geo_node_id)
INDEX idx_opp_tier (candidate_id, tier)
INDEX idx_opp_score (candidate_id, overall_score DESC)
```

---

## 25. Subscription

One subscription per candidate.

### Fields

| Field | Type | Required | Constraints | Notes |
|---|---|---|---|---|
| `id` | UUID | ✓ | PK | |
| `candidateId` | UUID | ✓ | FK → Candidate, unique | One-to-one |
| `planTier` | PlanTier | ✓ | enum | |
| `status` | SubscriptionStatus | ✓ | enum, default `TRIALING` | |
| `priceMonthly` | Int | ✓ | paise (INR × 100) | e.g. 499900 = ₹4999 |
| `currency` | String | ✓ | `INR`, max 3 | |
| `trialEndsAt` | Timestamp | — | | |
| `currentPeriodStart` | Timestamp | ✓ | | |
| `currentPeriodEnd` | Timestamp | ✓ | | |
| `cancelAtPeriodEnd` | Boolean | ✓ | default `false` | |
| `cancelledAt` | Timestamp | — | | |
| `razorpaySubId` | String | — | unique, max 100 | Razorpay subscription ID |
| `razorpayCustomerId` | String | — | max 100 | |
| `createdAt` | Timestamp | ✓ | auto | |
| `updatedAt` | Timestamp | ✓ | auto-update | |

### Indexes

```sql
UNIQUE idx_subscriptions_candidate_id (candidate_id)
UNIQUE idx_subscriptions_razorpay_sub_id (razorpay_sub_id)
INDEX idx_subscriptions_status (status)
INDEX idx_subscriptions_period_end (current_period_end)  -- for renewal jobs
```

### Plan Limits Reference

| Plan | Agents | Voters DB | AI Text/mo | AI Image/mo | Candidates |
|---|---|---|---|---|---|
| PLAN_5 | 15 | 500 | 20 | 0 | 1 |
| PLAN_1 | 25 | 2,000 | 50 | 0 | 1 |
| PLAN_2 | 100 | 15,000 | 200 | 0 | 1 |
| PLAN_3 | 500 | 250,000 | 1,000 | 50 | 1 |
| PLAN_4 | Unlimited | 2,000,000 | 5,000 | 200 | Up to 10 |

---

## 26. Invoice

Billing invoices.

### Fields

| Field | Type | Required | Constraints | Notes |
|---|---|---|---|---|
| `id` | UUID | ✓ | PK | |
| `candidateId` | UUID | ✓ | FK → Candidate | RLS |
| `subscriptionId` | UUID | — | FK → Subscription | |
| `razorpayInvoiceId` | String | — | max 100 | |
| `razorpayPaymentId` | String | — | max 100 | |
| `number` | String | ✓ | unique, `NW-{YEAR}-{SEQ}` | e.g. NW-2026-001234 |
| `status` | InvoiceStatus | ✓ | enum | |
| `description` | String | ✓ | max 500 | |
| `amountDue` | Int | ✓ | paise | |
| `amountPaid` | Int | ✓ | paise, default `0` | |
| `currency` | String | ✓ | `INR` | |
| `tax` | Int | — | paise, 18% GST | |
| `lineItems` | JSON | ✓ | `[{ desc, qty, unit, amount }]` | |
| `pdfUrl` | String | — | valid URL | R2 URL |
| `dueDate` | Timestamp | — | | |
| `paidAt` | Timestamp | — | | |
| `createdAt` | Timestamp | ✓ | auto | |

### Indexes

```sql
UNIQUE idx_invoices_number (number)
INDEX idx_invoices_candidate_id (candidate_id)
INDEX idx_invoices_status (candidate_id, status)
INDEX idx_invoices_created_at (created_at DESC)
```

---

## 27. AddOn

Purchased add-on packs (AI credits, SMS packs, etc.)

### Fields

| Field | Type | Required | Constraints | Notes |
|---|---|---|---|---|
| `id` | UUID | ✓ | PK | |
| `candidateId` | UUID | ✓ | FK → Candidate | RLS |
| `invoiceId` | UUID | — | FK → Invoice | |
| `type` | AddonType | ✓ | enum | |
| `quantity` | Int | ✓ | positive | Credits/SMS/calls purchased |
| `remaining` | Int | ✓ | 0 to quantity | Decremented on use |
| `priceTotal` | Int | ✓ | paise | |
| `expiresAt` | Timestamp | ✓ | purchasedAt + 30 days | |
| `purchasedAt` | Timestamp | ✓ | auto | |

### Indexes

```sql
INDEX idx_addons_candidate_id (candidate_id)
INDEX idx_addons_type (candidate_id, type, remaining)
INDEX idx_addons_expires_at (expires_at) WHERE remaining > 0
```

---

## 28. AiCreditLog

Per-request AI credit usage log.

### Fields

| Field | Type | Required | Constraints | Notes |
|---|---|---|---|---|
| `id` | UUID | ✓ | PK | |
| `candidateId` | UUID | ✓ | FK → Candidate | RLS |
| `userId` | UUID | ✓ | FK → User | Who triggered |
| `contentId` | UUID | — | FK → Content | If saved to library |
| `model` | AiModel | ✓ | enum | |
| `generationType` | AiGenerationType | ✓ | enum | |
| `prompt` | String | — | max 2000 | Stored for audit |
| `language` | String | — | ISO 639-1 | |
| `creditsUsed` | Int | ✓ | positive | |
| `latencyMs` | Int | — | | API latency |
| `success` | Boolean | ✓ | | |
| `errorCode` | String | — | max 100 | If failed |
| `createdAt` | Timestamp | ✓ | auto | |

### Indexes

```sql
INDEX idx_ai_credits_candidate_id (candidate_id)
INDEX idx_ai_credits_created_at (candidate_id, created_at DESC)
INDEX idx_ai_credits_model (model, created_at DESC)  -- platform analytics
```

---

## 29. Notification

In-app notifications.

### Fields

| Field | Type | Required | Constraints | Notes |
|---|---|---|---|---|
| `id` | UUID | ✓ | PK | |
| `candidateId` | UUID | ✓ | FK → Candidate | RLS |
| `userId` | UUID | ✓ | FK → User | Recipient |
| `type` | NotifType | ✓ | enum | |
| `title` | String | ✓ | max 200 | |
| `body` | String | ✓ | max 1000 | |
| `metadata` | JSON | — | | `{ contentId, channel, jobId, ... }` |
| `isRead` | Boolean | ✓ | default `false` | |
| `readAt` | Timestamp | — | | |
| `createdAt` | Timestamp | ✓ | auto | |

### Indexes

```sql
INDEX idx_notifications_user_id (user_id, is_read, created_at DESC)
INDEX idx_notifications_candidate_id (candidate_id)
INDEX idx_notifications_type (candidate_id, type)
```

---

## 30. NotificationPreference

Per-user notification delivery settings.

### Fields

| Field | Type | Required | Constraints | Notes |
|---|---|---|---|---|
| `id` | UUID | ✓ | PK | |
| `userId` | UUID | ✓ | FK → User, unique | One-to-one |
| `emailEnabled` | Boolean | ✓ | default `true` | |
| `emailTypes` | String[] | ✓ | subset of NotifType | |
| `pushEnabled` | Boolean | ✓ | default `true` | |
| `pushTypes` | String[] | ✓ | default `["ALL"]` | |
| `whatsappEnabled` | Boolean | ✓ | default `false` | |
| `whatsappTypes` | String[] | ✓ | default `[]` | |
| `updatedAt` | Timestamp | ✓ | auto-update | |

---

## 31. FcmToken

Firebase Cloud Messaging tokens for push notifications.

### Fields

| Field | Type | Required | Constraints | Notes |
|---|---|---|---|---|
| `id` | UUID | ✓ | PK | |
| `userId` | UUID | ✓ | FK → User | |
| `token` | String | ✓ | unique, max 500 | FCM device token |
| `platform` | String | ✓ | `ANDROID|IOS|WEB` | |
| `deviceName` | String | — | max 200 | |
| `isActive` | Boolean | ✓ | default `true` | |
| `createdAt` | Timestamp | ✓ | auto | |
| `updatedAt` | Timestamp | ✓ | auto-update | |

### Indexes

```sql
UNIQUE idx_fcm_tokens_token (token)
INDEX idx_fcm_tokens_user_id (user_id, is_active) WHERE is_active = true
```

---

## 32. AuditLog

Immutable audit trail. No update, no delete.

### Fields

| Field | Type | Required | Constraints | Notes |
|---|---|---|---|---|
| `id` | UUID | ✓ | PK | |
| `candidateId` | UUID | ✓ | FK → Candidate | RLS |
| `userId` | UUID | ✓ | FK → User | Who performed action |
| `action` | String | ✓ | max 100 | e.g. `content.create`, `voter.import` |
| `resource` | String | ✓ | max 100 | e.g. `content`, `voter` |
| `resourceId` | String | — | max 36 | UUID of affected row |
| `oldValue` | JSON | — | | Snapshot before change |
| `newValue` | JSON | — | | Snapshot after change |
| `ipAddress` | String | — | max 45 | |
| `userAgent` | String | — | max 512 | |
| `statusCode` | Int | — | HTTP status code | |
| `metadata` | JSON | — | | Extra context |
| `createdAt` | Timestamp | ✓ | auto | Immutable — no updatedAt |

### Indexes

```sql
INDEX idx_audit_candidate_id (candidate_id, created_at DESC)
INDEX idx_audit_user_id (user_id, created_at DESC)
INDEX idx_audit_resource (candidate_id, resource, resource_id)
INDEX idx_audit_action (candidate_id, action, created_at DESC)
```

### Notes

`AuditLog` is append-only. No UPDATE or DELETE permissions granted to app role.  
Retention policy: 2 years rolling (automated pg_partman partition drop).

---

## Relationship Diagram (Text)

```
Party ──(1:N)──► Candidate ──(1:N)──► User
                     │                  └──► RefreshToken
                     │                  └──► UserSession
                     │                  └──► OtpRecord
                     │
                     ├──(1:N)──► Campaign ──(1:N)──► CalendarEvent
                     │               └──(1:N)──► Content ──(1:N)──► ContentApproval
                     │                               └──(1:N)──► PublishJob
                     │
                     ├──(1:N)──► ChannelConfig
                     ├──(1:N)──► BroadcastList
                     ├──(1:N)──► ContentTemplate
                     ├──(1:N)──► CandidateDocument
                     │
                     ├──(1:N)──► Agent ──(1:N)──► AgentTask
                     │               └──(1:N)──► Voter ──(1:N)──► VoterSurveyResponse
                     │                                └──(1:N)──► ConsentRecord
                     │
                     ├──(1:N)──► GeoNode ──(1:N)──► MicroZone
                     │               └──(1:N)──► BoothHistoricalResult
                     │               └──(1:1)──► OpportunityIndex
                     │
                     ├──(1:1)──► Subscription ──(1:N)──► Invoice
                     │                               └──(1:N)──► AddOn
                     │
                     ├──(1:N)──► AiCreditLog
                     ├──(1:N)──► Notification
                     ├──(1:N)──► AuditLog
                     └──(1:N)──► FcmToken (via User)
```

---

*Document generated from SRS v4.1 · Last updated: 2026-05-24*
