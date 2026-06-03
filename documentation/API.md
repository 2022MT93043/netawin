# NetaWin API Reference

**Version**: v1  
**Base URL**: `https://api.netawin.com/api/v1` (production) · `http://localhost:3001/api/v1` (local)  
**Source**: Derived from SRS v4.1 and HLD v1.0

---

## Contents

1. [Conventions](#conventions)
2. [Authentication](#1-authentication--auth)
3. [Candidates](#2-candidates--candidates)
4. [Parties](#3-parties--parties)
5. [Campaigns](#4-campaigns--campaigns)
6. [Content](#5-content--content)
7. [AI Generation](#6-ai-generation--ai)
8. [Publishing](#7-publishing--publishing)
9. [Channel Config](#8-channel-config--channels)
10. [Agents](#9-agents--agents)
11. [Voters](#10-voters--voters)
12. [Geo & Booth](#11-geo--booth--geo)
13. [Analytics](#12-analytics--analytics)
14. [Billing](#13-billing--billing)
15. [Notifications](#14-notifications--notifications)
16. [Consent](#15-consent--consent)
17. [Audit](#16-audit--audit)
18. [Admin](#17-admin--admin)
19. [Webhooks](#18-webhooks--webhooks)
20. [Error Reference](#error-reference)

---

## Conventions

### Authentication

All protected endpoints require:

```
Authorization: Bearer <access_token>
```

JWT claims include: `sub` (userId), `candidateId`, `partyId?`, `role`, `email`.

### Multi-Tenancy

Every request is scoped to the authenticated candidate via PostgreSQL RLS.  
The API server sets `SET LOCAL app.current_candidate_id = '<uuid>'` before each query.  
Party-admin endpoints additionally scope by `partyId`.

### Request / Response format

```json
// Success
{ "success": true, "data": <T>, "meta": <PaginationMeta?> }

// Error
{ "success": false, "error": "Human-readable message", "code": "ERROR_CODE", "details": <ZodErrors?> }
```

### Pagination (offset)

```
GET /resource?page=1&limit=20
```

```json
"meta": { "page": 1, "limit": 20, "total": 150, "totalPages": 8, "hasNext": true, "hasPrev": false }
```

### Date format

All timestamps are **ISO 8601 UTC** strings: `"2026-05-24T10:30:00.000Z"`

### Rate limits

| Scope | Window | Limit |
|---|---|---|
| Global | 15 min | 100 req |
| Auth endpoints | 15 min | 10 req |
| AI generation | 1 min | 20 req |
| SMS/Robocall send | 1 hour | 500 req |

Rate-limit headers: `RateLimit-Limit`, `RateLimit-Remaining`, `RateLimit-Reset`

### User roles (RBAC)

| Role | Description |
|---|---|
| `SUPER_ADMIN` | Platform operator — full access |
| `PARTY_ADMIN` | Party HQ — all candidates in party |
| `CANDIDATE` | Campaign owner — full tenant access |
| `CAMPAIGN_MANAGER` | Content, agents, voters, publishing |
| `FIELD_AGENT` | Voter data entry, attendance |
| `VIEWER` | Read-only analytics |

---

## 1. Authentication · `/auth`

### POST /auth/register

Start pay-before-profile registration. Creates subscription intent before profile.

**Auth**: None  
**Rate limit**: 10/15 min

**Request body**
```json
{
  "email": "candidate@example.com",
  "phone": "+919876543210",
  "fullName": "Ramesh Kumar",
  "planTier": "PLAN_3",
  "electionType": "VIDHAN_SABHA"
}
```

**Validation**
- `email`: valid email, unique
- `phone`: E.164 format, Indian number
- `planTier`: `PLAN_1|PLAN_2|PLAN_3|PLAN_4|PLAN_5|PROFILE_BUILDER`

**Response `201`**
```json
{
  "success": true,
  "data": {
    "registrationId": "reg_abc123",
    "razorpayOrderId": "order_xyz456",
    "amount": 499900,
    "currency": "INR",
    "expiresAt": "2026-05-24T10:45:00.000Z"
  }
}
```

**Errors**: `400 VALIDATION_ERROR` · `409 EMAIL_ALREADY_EXISTS`

---

### POST /auth/register/verify-payment

Verify Razorpay payment and activate account.

**Auth**: None

**Request body**
```json
{
  "registrationId": "reg_abc123",
  "razorpayPaymentId": "pay_xxx",
  "razorpayOrderId": "order_xyz456",
  "razorpaySignature": "sha256_hmac_signature"
}
```

**Response `201`**
```json
{
  "success": true,
  "data": {
    "userId": "uuid",
    "candidateId": "uuid",
    "accessToken": "eyJ...",
    "refreshToken": "eyJ...",
    "expiresIn": 3600
  }
}
```

**Errors**: `400 INVALID_SIGNATURE` · `400 PAYMENT_FAILED` · `409 ALREADY_VERIFIED`

---

### POST /auth/login

**Auth**: None  
**Rate limit**: 10/15 min

**Request body** (choose one)
```json
// Email + password
{ "email": "user@example.com", "password": "min8chars" }

// OTP (after requesting OTP)
{ "phone": "+919876543210", "otp": "123456" }
```

**Response `200`**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "fullName": "Ramesh Kumar",
      "role": "CANDIDATE",
      "candidateId": "uuid",
      "partyId": null,
      "avatarUrl": null
    },
    "tokens": {
      "accessToken": "eyJ...",
      "refreshToken": "eyJ...",
      "expiresIn": 3600
    }
  }
}
```

**Errors**: `401 INVALID_CREDENTIALS` · `403 ACCOUNT_SUSPENDED` · `429 RATE_LIMIT_EXCEEDED`

---

### POST /auth/otp/send

**Auth**: None  
**Rate limit**: 5/15 min

**Request body**
```json
{ "phone": "+919876543210", "purpose": "LOGIN" }
```

`purpose`: `LOGIN | REGISTER | RESET_PASSWORD`

**Response `200`**
```json
{ "success": true, "data": { "otpId": "otp_abc", "expiresIn": 300 } }
```

---

### POST /auth/refresh

Rotate refresh token.

**Auth**: None

**Request body**
```json
{ "refreshToken": "eyJ..." }
```

**Response `200`**
```json
{
  "success": true,
  "data": {
    "accessToken": "eyJ...",
    "refreshToken": "eyJ...",
    "expiresIn": 3600
  }
}
```

**Errors**: `401 INVALID_REFRESH_TOKEN` · `401 TOKEN_FAMILY_REVOKED`

---

### POST /auth/logout

**Auth**: Required

**Response `204`** (no body)

---

### GET /auth/me

**Auth**: Required

**Response `200`**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "email": "user@example.com",
    "fullName": "Ramesh Kumar",
    "role": "CANDIDATE",
    "candidateId": "uuid",
    "partyId": null,
    "avatarUrl": "https://r2.netawin.com/avatars/uuid.jpg",
    "twoFactorEnabled": false,
    "lastLoginAt": "2026-05-24T08:00:00.000Z"
  }
}
```

---

### POST /auth/2fa/enable

**Auth**: Required  
**Roles**: Any

**Request body**
```json
{ "totp": "123456" }
```

**Response `200`**
```json
{ "success": true, "data": { "backupCodes": ["abc123", "def456"] } }
```

---

### GET /auth/sessions

List active sessions for the current user.

**Auth**: Required

**Response `200`**
```json
{
  "success": true,
  "data": [
    {
      "sessionId": "sess_abc",
      "ipAddress": "103.x.x.x",
      "userAgent": "Chrome/125 Windows",
      "lastActiveAt": "2026-05-24T09:00:00.000Z",
      "current": true
    }
  ]
}
```

---

### DELETE /auth/sessions/:sessionId

Force-logout a specific session.

**Auth**: Required  
**Response `204`**

---

## 2. Candidates · `/candidates`

### GET /candidates/me

Get the authenticated candidate's full profile.

**Auth**: Required

**Response `200`**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "name": "Ramesh Kumar",
    "slug": "ramesh-kumar-lucknow",
    "electionType": "VIDHAN_SABHA",
    "constituency": "Lucknow West",
    "state": "Uttar Pradesh",
    "district": "Lucknow",
    "photoUrl": "https://r2.netawin.com/candidates/uuid/photo.jpg",
    "bio": "...",
    "manifesto": "...",
    "partyId": "uuid",
    "brandKit": {
      "primaryColor": "#FF6B35",
      "secondaryColor": "#1B4F72",
      "logoUrl": "...",
      "symbol": "..."
    },
    "socialLinks": {
      "facebook": "https://facebook.com/rameshlucknow",
      "instagram": null,
      "youtube": null,
      "twitter": null
    },
    "isActive": true,
    "createdAt": "2026-01-01T00:00:00.000Z"
  }
}
```

---

### PUT /candidates/me

Update candidate profile.

**Auth**: Required  
**Roles**: `CANDIDATE`, `PARTY_ADMIN`, `SUPER_ADMIN`

**Request body** (all fields optional)
```json
{
  "name": "Ramesh Kumar Gupta",
  "bio": "Updated bio...",
  "manifesto": "My vision for Lucknow West...",
  "photoUrl": "https://r2.netawin.com/...",
  "brandKit": {
    "primaryColor": "#FF6B35",
    "secondaryColor": "#1B4F72",
    "logoUrl": "..."
  },
  "socialLinks": {
    "facebook": "https://facebook.com/..."
  }
}
```

**Response `200`** → updated candidate object

---

### GET /candidates/me/team

List team members (users) under this candidate.

**Auth**: Required  
**Roles**: `CANDIDATE` and above  
**Query**: `page`, `limit`, `role`

**Response `200`**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "email": "manager@example.com",
      "fullName": "Priya Singh",
      "role": "CAMPAIGN_MANAGER",
      "isActive": true,
      "lastLoginAt": "2026-05-23T14:00:00.000Z"
    }
  ],
  "meta": { "page": 1, "limit": 20, "total": 5, "totalPages": 1, "hasNext": false, "hasPrev": false }
}
```

---

### POST /candidates/me/team/invite

Invite a team member.

**Auth**: Required  
**Roles**: `CANDIDATE`, `PARTY_ADMIN`

**Request body**
```json
{
  "email": "agent@example.com",
  "role": "FIELD_AGENT",
  "channel": "EMAIL"
}
```

`channel`: `EMAIL | WHATSAPP`

**Response `201`**
```json
{ "success": true, "data": { "inviteId": "inv_abc", "expiresAt": "2026-05-31T00:00:00.000Z" } }
```

---

### PATCH /candidates/me/team/:userId

Update a team member's role or status.

**Auth**: Required  
**Roles**: `CANDIDATE`, `PARTY_ADMIN`

**Request body**
```json
{ "role": "CAMPAIGN_MANAGER", "isActive": true }
```

**Response `200`** → updated user object

---

### DELETE /candidates/me/team/:userId

Remove a team member.

**Auth**: Required  
**Roles**: `CANDIDATE`  
**Response `204`**

---

### POST /candidates/me/documents

Upload a campaign document (affidavit, nomination, etc.)

**Auth**: Required  
**Roles**: `CANDIDATE`  
**Content-Type**: `multipart/form-data`

**Form fields**
```
file: <binary>
type: AFFIDAVIT | NOMINATION | ASSET_DECLARATION | OTHER
name: "Nomination Form 2026"
```

**Response `201`**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "name": "Nomination Form 2026",
    "type": "NOMINATION",
    "url": "https://r2.netawin.com/docs/uuid/nomination.pdf",
    "sizeBytes": 204800,
    "uploadedAt": "2026-05-24T10:00:00.000Z"
  }
}
```

---

## 3. Parties · `/parties`

### GET /parties/me

Get party profile (Party Admin only).

**Auth**: Required  
**Roles**: `PARTY_ADMIN`, `SUPER_ADMIN`

**Response `200`** → party object

---

### GET /parties/me/candidates

List all candidates under a party.

**Auth**: Required  
**Roles**: `PARTY_ADMIN`, `SUPER_ADMIN`  
**Query**: `page`, `limit`, `state`, `electionType`, `isActive`

**Response `200`** → paginated list of candidate objects

---

### GET /parties/me/analytics

Aggregated analytics across all candidates.

**Auth**: Required  
**Roles**: `PARTY_ADMIN`, `SUPER_ADMIN`

**Response `200`**
```json
{
  "success": true,
  "data": {
    "totalCandidates": 12,
    "activeCampaigns": 8,
    "totalVoters": 1250000,
    "totalContent": 4500,
    "totalPublished": 3200,
    "byState": [
      { "state": "Uttar Pradesh", "candidates": 5, "voters": 650000 }
    ]
  }
}
```

---

## 4. Campaigns · `/campaigns`

### GET /campaigns

List all campaigns for the authenticated candidate.

**Auth**: Required  
**Query**: `page=1`, `limit=20`, `status`, `from`, `to`

`status`: `PLANNING|ACTIVE|PAUSED|COMPLETED|ARCHIVED`

**Response `200`**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "title": "Diwali Outreach 2026",
      "description": "Festival greetings and manifesto push",
      "status": "ACTIVE",
      "startDate": "2026-10-01T00:00:00.000Z",
      "endDate": "2026-10-25T00:00:00.000Z",
      "budget": 50000.00,
      "tags": ["festival", "manifesto"],
      "contentCount": 12,
      "publishedCount": 9,
      "createdAt": "2026-05-20T00:00:00.000Z",
      "updatedAt": "2026-05-24T00:00:00.000Z"
    }
  ],
  "meta": { "page": 1, "limit": 20, "total": 3, "totalPages": 1, "hasNext": false, "hasPrev": false }
}
```

---

### POST /campaigns

Create a new campaign.

**Auth**: Required  
**Roles**: `CAMPAIGN_MANAGER` and above

**Request body**
```json
{
  "title": "Diwali Outreach 2026",
  "description": "Festival greetings and manifesto push",
  "startDate": "2026-10-01T00:00:00.000Z",
  "endDate": "2026-10-25T00:00:00.000Z",
  "budget": 50000.00,
  "tags": ["festival", "manifesto"],
  "milestones": [
    { "title": "Manifesto Release", "date": "2026-10-05T00:00:00.000Z" },
    { "title": "Door-to-Door Drive", "date": "2026-10-15T00:00:00.000Z" }
  ]
}
```

**Validation**
- `title`: 3–200 chars, required
- `startDate` must be before `endDate`
- `budget`: positive decimal

**Response `201`** → campaign object

**Errors**: `400 VALIDATION_ERROR` · `403 PLAN_LIMIT_REACHED`

---

### GET /campaigns/:id

**Auth**: Required  
**Response `200`** → campaign object (full, with milestones)

**Errors**: `404 NOT_FOUND`

---

### PUT /campaigns/:id

**Auth**: Required  
**Roles**: `CAMPAIGN_MANAGER` and above

**Request body**: same as POST (all fields optional)

**Response `200`** → updated campaign object

---

### PATCH /campaigns/:id/status

**Auth**: Required  
**Roles**: `CANDIDATE` and above

**Request body**
```json
{ "status": "PAUSED", "reason": "Election code of conduct silent period" }
```

**Response `200`** → campaign object

**Errors**: `400 INVALID_STATUS_TRANSITION`

---

### DELETE /campaigns/:id

Soft-delete (archive) a campaign.

**Auth**: Required  
**Roles**: `CANDIDATE` and above  
**Response `204`**

---

### GET /campaigns/:id/calendar

Get campaign calendar events.

**Auth**: Required  
**Query**: `from`, `to`

**Response `200`**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "type": "MILESTONE",
      "title": "Manifesto Release",
      "date": "2026-10-05T00:00:00.000Z",
      "status": "PENDING",
      "assignedTo": ["uuid1", "uuid2"]
    },
    {
      "id": "uuid",
      "type": "RALLY",
      "title": "Town Hall — Hazratganj",
      "date": "2026-10-10T16:00:00.000Z",
      "venue": "Hazratganj Maidan, Lucknow",
      "geoCoord": { "lat": 26.8467, "lng": 80.9462 },
      "crowdEstimate": 5000,
      "status": "CONFIRMED"
    }
  ]
}
```

---

### POST /campaigns/:id/calendar

Add a calendar event (rally, milestone, task).

**Auth**: Required  
**Roles**: `CAMPAIGN_MANAGER` and above

**Request body**
```json
{
  "type": "RALLY",
  "title": "Sadar Bazaar Rally",
  "date": "2026-10-18T15:00:00.000Z",
  "venue": "Sadar Bazaar Ground",
  "geoCoord": { "lat": 26.85, "lng": 80.95 },
  "crowdEstimate": 3000,
  "description": "Evening rally with cultural program"
}
```

**Response `201`** → calendar event object

---

## 5. Content · `/content`

### GET /content

List content library.

**Auth**: Required  
**Query**: `page`, `limit`, `type`, `campaignId`, `language`, `aiGenerated`

`type`: `TEXT|IMAGE|VIDEO|AUDIO|DOCUMENT`

**Response `200`**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "type": "IMAGE",
      "title": "Diwali Greeting Card",
      "body": null,
      "mediaUrls": ["https://r2.netawin.com/content/uuid/card.jpg"],
      "language": "hi",
      "aiGenerated": true,
      "campaignId": "uuid",
      "publishedChannels": ["FACEBOOK", "WHATSAPP"],
      "createdAt": "2026-05-24T08:00:00.000Z"
    }
  ],
  "meta": { "page": 1, "limit": 20, "total": 45, "totalPages": 3, "hasNext": true, "hasPrev": false }
}
```

---

### POST /content

Create content manually.

**Auth**: Required  
**Roles**: `CAMPAIGN_MANAGER` and above

**Request body**
```json
{
  "type": "TEXT",
  "title": "WhatsApp Broadcast — Rally Reminder",
  "body": "नमस्ते! कल शाम 5 बजे हज़रतगंज मैदान में हमारे साथ जुड़ें।",
  "language": "hi",
  "campaignId": "uuid",
  "tags": ["rally", "reminder"],
  "mediaUrls": []
}
```

**Validation**
- `type`: required enum
- `body`: required for TEXT, max 4000 chars
- `language`: ISO 639-1 code
- `mediaUrls`: max 10 URLs

**Response `201`** → content object

---

### GET /content/:id

**Auth**: Required  
**Response `200`** → content object (full, with publish history)

---

### PUT /content/:id

**Auth**: Required  
**Roles**: `CAMPAIGN_MANAGER` and above  
**Request body**: same as POST (all optional)  
**Response `200`** → updated content object

---

### DELETE /content/:id

Soft-delete content. Cannot delete if any publish job is `PUBLISHING`.

**Auth**: Required  
**Roles**: `CAMPAIGN_MANAGER` and above  
**Response `204`**

**Errors**: `409 CONTENT_BEING_PUBLISHED`

---

### POST /content/upload

Upload media files to Cloudflare R2.

**Auth**: Required  
**Content-Type**: `multipart/form-data`  
**Max size**: 100 MB per file

**Form fields**
```
files[]: <binary> (up to 10 files)
folder: "images" | "videos" | "documents"
```

**Response `201`**
```json
{
  "success": true,
  "data": {
    "uploaded": [
      {
        "originalName": "photo.jpg",
        "url": "https://r2.netawin.com/candidates/uuid/images/photo.jpg",
        "sizeBytes": 204800,
        "mimeType": "image/jpeg"
      }
    ]
  }
}
```

---

### GET /content/upload/presigned

Get a pre-signed URL for direct browser-to-R2 upload.

**Auth**: Required  
**Query**: `filename`, `mimeType`, `folder`

**Response `200`**
```json
{
  "success": true,
  "data": {
    "uploadUrl": "https://r2.netawin.com/...",
    "publicUrl": "https://r2.netawin.com/candidates/uuid/...",
    "expiresAt": "2026-05-24T10:15:00.000Z"
  }
}
```

---

### POST /content/:id/approve

Approve content (moves from `DRAFT` to `APPROVED` in approval workflow).

**Auth**: Required  
**Roles**: `CAMPAIGN_MANAGER` and above

**Request body**
```json
{ "comment": "Looks good — approved for Facebook and WhatsApp" }
```

**Response `200`** → content object with status `APPROVED`

---

### POST /content/:id/reject

**Auth**: Required  
**Roles**: `CAMPAIGN_MANAGER` and above

**Request body**
```json
{ "reason": "Font not matching brand kit" }
```

**Response `200`** → content object with status `REJECTED`

---

## 6. AI Generation · `/ai`

### POST /ai/generate/text

Generate text content using Groq Llama 3.3 70B.

**Auth**: Required  
**Rate limit**: 20/min  
**Roles**: `CAMPAIGN_MANAGER` and above

**Request body**
```json
{
  "type": "SOCIAL_POST",
  "language": "hi",
  "prompt": "Create a Diwali greeting post that mentions education and employment promises",
  "tone": "INSPIRATIONAL",
  "maxLength": 280,
  "campaignId": "uuid",
  "saveToLibrary": true
}
```

`type`: `SOCIAL_POST|WHATSAPP_MESSAGE|PRESS_RELEASE|RALLY_ANNOUNCEMENT|SMS|SPEECH|POLICY_SUMMARY`  
`tone`: `FORMAL|INSPIRATIONAL|INFORMATIONAL|URGENT|CELEBRATORY`  
`language`: any of 16 supported Indian languages

**Response `200`**
```json
{
  "success": true,
  "data": {
    "contentId": "uuid",
    "text": "इस दीवाली, रोशनी की तरह हमारे क्षेत्र को भी रोशन करेंगे...",
    "creditsUsed": 1,
    "creditsRemaining": 999,
    "model": "groq/llama-3.3-70b",
    "generatedAt": "2026-05-24T10:00:00.000Z"
  }
}
```

**Errors**: `402 AI_CREDITS_EXHAUSTED` · `503 AI_SERVICE_UNAVAILABLE`

---

### POST /ai/generate/speech

Generate a speech script.

**Auth**: Required  
**Rate limit**: 5/min

**Request body**
```json
{
  "topic": "Infrastructure development in constituency",
  "language": "hi",
  "duration": 10,
  "audience": "GENERAL_PUBLIC",
  "includeStats": true,
  "campaignId": "uuid"
}
```

`duration`: speech minutes (5–60)  
`audience`: `GENERAL_PUBLIC|YOUTH|FARMERS|WOMEN|BUSINESS`

**Response `200`**
```json
{
  "success": true,
  "data": {
    "contentId": "uuid",
    "script": "भाइयों और बहनों...",
    "estimatedDuration": 10,
    "wordCount": 1200,
    "creditsUsed": 5
  }
}
```

---

### POST /ai/generate/image

Generate a poster/image (Stability AI / DALL-E 3).

**Auth**: Required  
**Roles**: Plan 2 and above (checked server-side)

**Request body**
```json
{
  "prompt": "Diwali greeting card with candidate photo and Indian flag",
  "style": "PHOTOREALISTIC",
  "dimensions": "1080x1080",
  "language": "hi",
  "candidatePhotoUrl": "https://r2.netawin.com/...",
  "campaignId": "uuid"
}
```

`dimensions`: `1080x1080|1920x1080|1080x1920|4:5`

**Response `200`**
```json
{
  "success": true,
  "data": {
    "contentId": "uuid",
    "imageUrl": "https://r2.netawin.com/content/uuid/ai-poster.jpg",
    "creditsUsed": 9,
    "creditsRemaining": 41
  }
}
```

**Errors**: `403 PLAN_DOES_NOT_SUPPORT_IMAGE_AI`

---

### POST /ai/translate

Translate existing content to another language.

**Auth**: Required

**Request body**
```json
{
  "contentId": "uuid",
  "targetLanguages": ["ta", "te", "bn"],
  "saveToLibrary": true
}
```

**Response `200`**
```json
{
  "success": true,
  "data": {
    "translations": [
      { "language": "ta", "contentId": "uuid-ta", "text": "..." },
      { "language": "te", "contentId": "uuid-te", "text": "..." },
      { "language": "bn", "contentId": "uuid-bn", "text": "..." }
    ],
    "creditsUsed": 3
  }
}
```

---

### GET /ai/credits

Get remaining AI credit balance.

**Auth**: Required

**Response `200`**
```json
{
  "success": true,
  "data": {
    "textCredits": 950,
    "imageCredits": 41,
    "textCreditsPerMonth": 1000,
    "imageCreditsPerMonth": 50,
    "resetDate": "2026-06-01T00:00:00.000Z"
  }
}
```

---

## 7. Publishing · `/publishing`

### GET /publishing/jobs

List publish jobs.

**Auth**: Required  
**Query**: `page`, `limit`, `status`, `channel`, `from`, `to`

`status`: `DRAFT|SCHEDULED|PUBLISHING|PUBLISHED|FAILED`

**Response `200`**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "contentId": "uuid",
      "contentTitle": "Diwali Greeting Card",
      "channel": "FACEBOOK",
      "status": "PUBLISHED",
      "scheduledAt": "2026-10-20T08:00:00.000Z",
      "publishedAt": "2026-10-20T08:00:12.000Z",
      "externalId": "fb_post_xxx",
      "reach": 4200,
      "engagement": 312,
      "retryCount": 0,
      "errorMessage": null
    }
  ],
  "meta": { "page": 1, "limit": 20, "total": 85, "totalPages": 5, "hasNext": true, "hasPrev": false }
}
```

---

### POST /publishing/schedule

Schedule content for one or more channels.

**Auth**: Required  
**Roles**: `CAMPAIGN_MANAGER` and above

**Request body**
```json
{
  "contentId": "uuid",
  "channels": ["FACEBOOK", "INSTAGRAM", "WHATSAPP"],
  "scheduledAt": "2026-10-20T08:00:00.000Z",
  "options": {
    "FACEBOOK": { "pageId": "12345", "boostBudget": 500 },
    "WHATSAPP": { "broadcastListId": "uuid", "templateId": "uuid" }
  }
}
```

**Validation**
- `scheduledAt`: must be in the future (min 5 minutes)
- `channels`: at least 1, channels must be connected (see `/channels`)
- Silent period check: if MCC silent period is active, returns `403 SILENT_PERIOD_ACTIVE`

**Response `201`**
```json
{
  "success": true,
  "data": {
    "jobs": [
      { "jobId": "uuid", "channel": "FACEBOOK", "status": "SCHEDULED", "scheduledAt": "2026-10-20T08:00:00.000Z" },
      { "jobId": "uuid", "channel": "INSTAGRAM", "status": "SCHEDULED", "scheduledAt": "2026-10-20T08:00:00.000Z" },
      { "jobId": "uuid", "channel": "WHATSAPP", "status": "SCHEDULED", "scheduledAt": "2026-10-20T08:00:00.000Z" }
    ]
  }
}
```

**Errors**: `400 CHANNEL_NOT_CONNECTED` · `403 SILENT_PERIOD_ACTIVE` · `402 PLAN_CHANNEL_LIMIT`

---

### POST /publishing/publish-now

Publish immediately (no scheduling).

**Auth**: Required  
**Roles**: `CAMPAIGN_MANAGER` and above

**Request body**
```json
{
  "contentId": "uuid",
  "channels": ["WHATSAPP", "TELEGRAM"]
}
```

**Response `201`** → same as schedule (jobs with status `PUBLISHING`)

---

### DELETE /publishing/jobs/:jobId

Cancel a scheduled publish job (only if status is `SCHEDULED`).

**Auth**: Required  
**Roles**: `CAMPAIGN_MANAGER` and above  
**Response `204`**

**Errors**: `409 CANNOT_CANCEL_NON_SCHEDULED_JOB`

---

### POST /publishing/jobs/:jobId/retry

Retry a failed job.

**Auth**: Required  
**Roles**: `CAMPAIGN_MANAGER` and above  
**Response `200`** → job with status `SCHEDULED`

---

### GET /publishing/jobs/:jobId

**Auth**: Required  
**Response `200`** → full job object with analytics

---

### GET /publishing/calendar

Unified publishing calendar across all channels.

**Auth**: Required  
**Query**: `from` (required), `to` (required), `channels[]`

**Response `200`**
```json
{
  "success": true,
  "data": [
    {
      "date": "2026-10-20",
      "jobs": [
        { "jobId": "uuid", "channel": "FACEBOOK", "contentTitle": "Diwali Card", "scheduledAt": "2026-10-20T08:00:00.000Z", "status": "SCHEDULED" }
      ]
    }
  ]
}
```

---

## 8. Channel Config · `/channels`

### GET /channels/status

Get connection status for all channels.

**Auth**: Required

**Response `200`**
```json
{
  "success": true,
  "data": {
    "FACEBOOK": { "connected": true, "pageId": "12345", "pageName": "Ramesh Kumar Official", "expiresAt": "2026-08-01T00:00:00.000Z" },
    "INSTAGRAM": { "connected": true, "username": "@rameshlucknow", "expiresAt": "2026-08-01T00:00:00.000Z" },
    "WHATSAPP": { "connected": true, "phone": "+919876543210", "tier": "CLOUD_API" },
    "YOUTUBE": { "connected": false },
    "TWITTER": { "connected": false },
    "TELEGRAM": { "connected": false },
    "SMS": { "connected": true, "provider": "MSG91", "balance": 1250 },
    "EMAIL": { "connected": true, "provider": "RESEND", "fromEmail": "ramesh@netawin.com" }
  }
}
```

---

### POST /channels/:channel/connect

Initiate OAuth or API key connection for a channel.

**Auth**: Required  
**Roles**: `CANDIDATE` and above

**Path params**: `channel` = any `PublishChannel` value

**Request body** (varies by channel)
```json
// OAuth channels (FACEBOOK, INSTAGRAM, YOUTUBE, TWITTER, LINKEDIN)
{ "authCode": "oauth_code_from_redirect", "redirectUri": "https://app.netawin.com/settings/channels/callback" }

// API key channels (WHATSAPP via 360dialog)
{ "apiKey": "360dialog_api_key", "phone": "+919876543210" }

// SMS (MSG91)
{ "authKey": "msg91_auth_key", "senderId": "NETWIN" }
```

**Response `200`**
```json
{
  "success": true,
  "data": {
    "channel": "FACEBOOK",
    "connected": true,
    "pageName": "Ramesh Kumar Official",
    "expiresAt": "2026-08-01T00:00:00.000Z"
  }
}
```

---

### DELETE /channels/:channel/disconnect

**Auth**: Required  
**Roles**: `CANDIDATE`  
**Response `204`**

---

### GET /channels/:channel/oauth-url

Get OAuth redirect URL for a social channel.

**Auth**: Required  
**Query**: `redirectUri`

**Response `200`**
```json
{ "success": true, "data": { "oauthUrl": "https://www.facebook.com/v19.0/dialog/oauth?..." } }
```

---

## 9. Agents · `/agents`

### GET /agents

List field agents.

**Auth**: Required  
**Roles**: `CAMPAIGN_MANAGER` and above  
**Query**: `page`, `limit`, `zone`, `isActive`, `search`

**Response `200`**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "name": "Vijay Yadav",
      "phone": "+919876543211",
      "zone": "Sector 7, Lucknow West",
      "boothsAssigned": [201, 202, 203],
      "voterCount": 1250,
      "isActive": true,
      "lastActiveAt": "2026-05-24T07:00:00.000Z"
    }
  ],
  "meta": { "page": 1, "limit": 20, "total": 45, "totalPages": 3, "hasNext": true, "hasPrev": false }
}
```

---

### POST /agents

Create an agent.

**Auth**: Required  
**Roles**: `CAMPAIGN_MANAGER` and above

**Request body**
```json
{
  "name": "Vijay Yadav",
  "phone": "+919876543211",
  "zone": "Sector 7, Lucknow West",
  "boothNumbers": [201, 202, 203],
  "supervisorId": "uuid"
}
```

**Response `201`** → agent object

---

### POST /agents/bulk-import

Import agents from CSV.

**Auth**: Required  
**Roles**: `CANDIDATE` and above  
**Content-Type**: `multipart/form-data`

**Form fields**: `file: agents.csv`

Expected CSV columns: `name,phone,zone,booth_numbers`

**Response `202`**
```json
{
  "success": true,
  "data": {
    "jobId": "import_job_uuid",
    "status": "PROCESSING",
    "totalRows": 120,
    "message": "Import started — you'll be notified when complete"
  }
}
```

---

### GET /agents/:id

**Auth**: Required  
**Response `200`** → full agent object with assigned booths and voter count

---

### PUT /agents/:id

**Auth**: Required  
**Roles**: `CAMPAIGN_MANAGER` and above  
**Response `200`** → updated agent object

---

### DELETE /agents/:id

**Auth**: Required  
**Roles**: `CANDIDATE`  
**Response `204`**

---

### POST /agents/:id/tasks

Assign a task to an agent.

**Auth**: Required  
**Roles**: `CAMPAIGN_MANAGER` and above

**Request body**
```json
{
  "type": "DOOR_TO_DOOR",
  "title": "Cover Sector 7 households by EOD",
  "dueDate": "2026-05-25T18:00:00.000Z",
  "boothNumber": 201,
  "description": "Visit 150 identified swing voters"
}
```

`type`: `DOOR_TO_DOOR|VOTER_CONTACT|BOOTH_DUTY|MATERIAL_DISTRIBUTION|SURVEY|OTHER`

**Response `201`** → task object

---

### GET /agents/:id/tasks

**Auth**: Required  
**Query**: `status`  
**Response `200`** → list of tasks

---

## 10. Voters · `/voters`

### GET /voters

List voters with filtering.

**Auth**: Required  
**Roles**: `FIELD_AGENT` and above  
**Query**: `page`, `limit`, `boothNumber`, `agentId`, `isSupporter`, `consentGiven`, `search`

**Response `200`**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "name": "Sanjay Mishra",
      "phone": "+919876543212",
      "epicId": "UP/01/234/567890",
      "boothNumber": "201",
      "address": "H-45, Sector 7, Lucknow",
      "isSupporter": true,
      "consentGiven": true,
      "agentId": "uuid",
      "tags": ["confirmed_supporter", "vehicle_voter"],
      "lastContactAt": "2026-05-23T15:00:00.000Z"
    }
  ],
  "meta": { "page": 1, "limit": 20, "total": 12500, "totalPages": 625, "hasNext": true, "hasPrev": false }
}
```

---

### POST /voters

Add a single voter.

**Auth**: Required  
**Roles**: `FIELD_AGENT` and above

**Request body**
```json
{
  "name": "Sanjay Mishra",
  "phone": "+919876543212",
  "epicId": "UP/01/234/567890",
  "boothNumber": "201",
  "address": "H-45, Sector 7, Lucknow",
  "isSupporter": true,
  "consentGiven": true,
  "consentMethod": "VERBAL",
  "tags": ["confirmed_supporter"]
}
```

**Validation**
- `consentGiven: true` requires `consentMethod`
- `phone` must be E.164 format
- `epicId` format: state/ac/part/serial

**Response `201`** → voter object

---

### POST /voters/bulk-import

Import voter list from CSV.

**Auth**: Required  
**Roles**: `CAMPAIGN_MANAGER` and above  
**Content-Type**: `multipart/form-data`

**Form fields**: `file: voters.csv`

Expected CSV columns: `name,phone,epic_id,booth_number,address,is_supporter,consent_given`

**Response `202`** → import job object (same shape as agent import)

---

### GET /voters/:id

**Auth**: Required  
**Response `200`** → full voter object with contact history

---

### PATCH /voters/:id

**Auth**: Required  
**Roles**: `FIELD_AGENT` and above

**Request body** (all optional)
```json
{
  "isSupporter": true,
  "tags": ["confirmed_supporter", "vehicle_voter"],
  "surveyResponse": { "topIssue": "Roads", "partyPreference": "OUR_PARTY" }
}
```

**Response `200`** → updated voter object

---

### DELETE /voters/:id

**Auth**: Required  
**Roles**: `CAMPAIGN_MANAGER` and above  
**Response `204`**

---

### GET /voters/booth/:boothNumber/summary

Get booth-level summary stats.

**Auth**: Required

**Response `200`**
```json
{
  "success": true,
  "data": {
    "boothNumber": "201",
    "totalVoters": 1250,
    "contacted": 890,
    "supporters": 620,
    "oppositions": 180,
    "swings": 90,
    "consentGiven": 520,
    "agentsAssigned": ["uuid1", "uuid2"],
    "coveragePercent": 71.2
  }
}
```

---

### POST /voters/:id/survey

Record a survey response.

**Auth**: Required  
**Roles**: `FIELD_AGENT` and above

**Request body**
```json
{
  "answers": {
    "topIssue": "Employment",
    "rateCandidate": 8,
    "partyPreference": "OUR_PARTY",
    "willVote": true
  },
  "location": { "lat": 26.847, "lng": 80.946 },
  "notes": "Very enthusiastic supporter"
}
```

**Response `201`** → survey record

---

## 11. Geo & Booth · `/geo`

### GET /geo/hierarchy

Get geographic hierarchy for candidate's constituency.

**Auth**: Required  
**Query**: `level` (optional: `DISTRICT|CONSTITUENCY|SECTOR|BOOTH|MICRO_ZONE`)

**Response `200`**
```json
{
  "success": true,
  "data": {
    "constituency": "Lucknow West",
    "state": "Uttar Pradesh",
    "districts": [
      {
        "id": "uuid",
        "name": "Lucknow",
        "sectors": [
          {
            "id": "uuid",
            "name": "Sector 7",
            "booths": [
              {
                "boothNumber": "201",
                "address": "Govt School, Sector 7",
                "estimatedVoters": 1250,
                "agentsAssigned": 2,
                "contactRate": 71.2,
                "supporterRate": 69.7
              }
            ]
          }
        ]
      }
    ]
  }
}
```

---

### GET /geo/opportunity-index

Get opportunity index scores for geographic nodes.

**Auth**: Required  
**Roles**: Plan 3 and above  
**Query**: `level`, `parentId`

**Response `200`**
```json
{
  "success": true,
  "data": [
    {
      "nodeId": "uuid",
      "name": "Sector 7",
      "level": "SECTOR",
      "opportunityScore": 78.4,
      "tier": "HOT",
      "factors": {
        "voterDensity": 85,
        "historicalMargin": 12.3,
        "competitorStrength": 42,
        "agentCoverage": 71.2
      },
      "recommendation": "Prioritize door-to-door in this sector"
    }
  ]
}
```

`tier`: `HOT|WARM|COLD|NEUTRAL`

---

### POST /geo/micro-zones

Create a custom micro-zone (mohalla, colony, etc.)

**Auth**: Required  
**Roles**: `CAMPAIGN_MANAGER` and above

**Request body**
```json
{
  "name": "Green Park Colony",
  "parentSectorId": "uuid",
  "geoPolygon": [[26.847, 80.946], [26.848, 80.947], [26.849, 80.948]],
  "estimatedHouseholds": 250,
  "estimatedVoters": 750
}
```

**Response `201`** → micro-zone object

---

### GET /geo/booths/:boothNumber/history

Get historical election results for a booth (from seeded data).

**Auth**: Required  
**Response `200`**
```json
{
  "success": true,
  "data": {
    "boothNumber": "201",
    "elections": [
      {
        "year": 2022,
        "electionType": "VIDHAN_SABHA",
        "winner": "Ramesh Kumar",
        "winnerParty": "ABC Party",
        "margin": 312,
        "turnout": 68.4,
        "partyResults": [
          { "party": "ABC", "votes": 620, "percent": 48.2 },
          { "party": "XYZ", "votes": 308, "percent": 23.9 }
        ]
      }
    ]
  }
}
```

---

## 12. Analytics · `/analytics`

### GET /analytics/overview

Dashboard overview stats.

**Auth**: Required  
**Query**: `period` (`7d|30d|90d|custom`), `from`, `to`

**Response `200`**
```json
{
  "success": true,
  "data": {
    "period": { "from": "2026-04-24T00:00:00.000Z", "to": "2026-05-24T00:00:00.000Z" },
    "content": { "created": 45, "published": 38, "aiGenerated": 22 },
    "reach": { "total": 125000, "byChannel": { "FACEBOOK": 45000, "WHATSAPP": 62000, "SMS": 18000 } },
    "engagement": { "total": 8200, "rate": 6.56 },
    "voters": { "total": 12500, "contacted": 8900, "supporters": 6200, "consentGiven": 5200 },
    "agents": { "total": 45, "active": 38 },
    "campaigns": { "active": 2, "completed": 1 }
  }
}
```

---

### GET /analytics/social

Social media analytics by channel.

**Auth**: Required  
**Roles**: `CAMPAIGN_MANAGER` and above  
**Query**: `from` (required), `to` (required), `channels[]`

**Response `200`**
```json
{
  "success": true,
  "data": [
    {
      "channel": "FACEBOOK",
      "metrics": {
        "reach": 45000,
        "impressions": 72000,
        "engagement": 3200,
        "engagementRate": 7.11,
        "clicks": 890,
        "shares": 412,
        "comments": 189,
        "topPost": { "contentId": "uuid", "reach": 12000, "engagement": 890 }
      }
    }
  ]
}
```

---

### GET /analytics/field

Field campaign analytics.

**Auth**: Required  
**Query**: `from`, `to`, `agentId`, `boothNumber`

**Response `200`**
```json
{
  "success": true,
  "data": {
    "votersContacted": 8900,
    "newContacts": 350,
    "surveysCompleted": 2100,
    "supporterRate": 69.7,
    "contactRateByBooth": [
      { "boothNumber": "201", "contactRate": 71.2, "supporterRate": 69.7 }
    ],
    "agentActivity": [
      { "agentId": "uuid", "name": "Vijay Yadav", "contactsToday": 45, "tasksCompleted": 3 }
    ]
  }
}
```

---

### GET /analytics/content

Content performance analytics.

**Auth**: Required  
**Query**: `from`, `to`, `type`, `campaignId`

**Response `200`** → aggregated performance by content type, language, channel, time-of-day

---

### GET /analytics/export

Export analytics as CSV or PDF.

**Auth**: Required  
**Roles**: `CANDIDATE` and above  
**Query**: `type` (`SOCIAL|FIELD|CONTENT|OVERVIEW`), `format` (`CSV|PDF`), `from`, `to`

**Response**: File download (binary)  
**Headers**: `Content-Disposition: attachment; filename="netawin-analytics-2026-05.csv"`

---

## 13. Billing · `/billing`

### GET /billing/subscription

Get current subscription details.

**Auth**: Required  
**Roles**: `CANDIDATE` and above

**Response `200`**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "planTier": "PLAN_3",
    "planName": "MLA / Mayor / MLC",
    "status": "ACTIVE",
    "price": 499900,
    "currency": "INR",
    "currentPeriodStart": "2026-05-01T00:00:00.000Z",
    "currentPeriodEnd": "2026-06-01T00:00:00.000Z",
    "razorpaySubId": "sub_xxx",
    "usage": {
      "agents": { "used": 38, "limit": 500 },
      "voters": { "used": 12500, "limit": 250000 },
      "aiTextCredits": { "used": 50, "limit": 1000 },
      "aiImageCredits": { "used": 9, "limit": 50 },
      "candidates": { "used": 1, "limit": 1 }
    },
    "addOns": [
      { "type": "SMS_PACK", "quantity": 5000, "expiresAt": "2026-06-01T00:00:00.000Z" }
    ]
  }
}
```

---

### GET /billing/plans

List all available plans (public).

**Auth**: None

**Response `200`**
```json
{
  "success": true,
  "data": [
    {
      "tier": "PLAN_1",
      "name": "Panchayat / Ward",
      "target": "Sarpanch, Mukhiya, Ward Member",
      "priceMonthly": 49900,
      "currency": "INR",
      "features": {
        "candidates": 1,
        "agents": 25,
        "aiTextCreditsPerMonth": 50,
        "voterDb": 2000,
        "channels": ["WHATSAPP", "SMS", "FACEBOOK"]
      }
    },
    {
      "tier": "PLAN_3",
      "name": "MLA / Mayor / MLC",
      "target": "Assembly / city / upper house",
      "priceMonthly": 499900,
      "currency": "INR",
      "features": {
        "candidates": 1,
        "agents": 500,
        "aiTextCreditsPerMonth": 1000,
        "voterDb": 250000,
        "channels": ["ALL"]
      }
    }
  ]
}
```

---

### POST /billing/upgrade

Upgrade subscription plan.

**Auth**: Required  
**Roles**: `CANDIDATE`

**Request body**
```json
{ "targetPlan": "PLAN_4", "razorpayPaymentId": "pay_xxx" }
```

**Response `200`** → updated subscription object

---

### POST /billing/addon/purchase

Purchase an add-on (extra SMS, AI credits, etc.)

**Auth**: Required  
**Roles**: `CANDIDATE`

**Request body**
```json
{
  "addonType": "SMS_PACK",
  "quantity": 5000,
  "razorpayPaymentId": "pay_xxx"
}
```

`addonType`: `AI_TEXT_PACK|AI_IMAGE_PACK|SMS_PACK|SOCIAL_ACCOUNT`

**Response `201`** → addon object

---

### GET /billing/invoices

List invoices.

**Auth**: Required  
**Query**: `page`, `limit`

**Response `200`** → paginated list of invoice objects (amount, date, status, PDF URL)

---

### GET /billing/invoices/:invoiceId/download

Download invoice PDF.

**Auth**: Required  
**Response**: PDF binary

---

## 14. Notifications · `/notifications`

### GET /notifications

List notifications for the authenticated user.

**Auth**: Required  
**Query**: `page`, `limit`, `isRead`

**Response `200`**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "type": "PUBLISH_SUCCESS",
      "title": "Post published on Facebook",
      "body": "\"Diwali Greeting\" was successfully published on Facebook Page.",
      "isRead": false,
      "metadata": { "contentId": "uuid", "channel": "FACEBOOK" },
      "createdAt": "2026-05-24T08:01:00.000Z"
    }
  ],
  "meta": { "page": 1, "limit": 20, "total": 12, "totalPages": 1, "hasNext": false, "hasPrev": false }
}
```

`type`: `PUBLISH_SUCCESS|PUBLISH_FAILED|AI_CREDIT_LOW|SUBSCRIPTION_EXPIRING|AGENT_TASK_OVERDUE|BOOTH_TURNOUT_ALERT|VOTER_CONSENT_PENDING|IMPORT_COMPLETE|IMPORT_FAILED|SYSTEM`

---

### PATCH /notifications/:id/read

Mark a notification as read.

**Auth**: Required  
**Response `204`**

---

### PATCH /notifications/read-all

Mark all notifications as read.

**Auth**: Required  
**Response `204`**

---

### GET /notifications/preferences

Get notification delivery preferences.

**Auth**: Required

**Response `200`**
```json
{
  "success": true,
  "data": {
    "email": { "enabled": true, "types": ["PUBLISH_FAILED", "AI_CREDIT_LOW", "SUBSCRIPTION_EXPIRING"] },
    "push": { "enabled": true, "types": ["ALL"] },
    "whatsapp": { "enabled": false }
  }
}
```

---

### PUT /notifications/preferences

Update notification preferences.

**Auth**: Required  
**Request body**: same shape as GET response  
**Response `200`** → updated preferences

---

### POST /notifications/fcm-token

Register a Firebase FCM token for push notifications.

**Auth**: Required

**Request body**
```json
{ "token": "fcm_device_token", "platform": "ANDROID" }
```

`platform`: `ANDROID|IOS|WEB`  
**Response `204`**

---

## 15. Consent · `/consent`

### POST /consent/record

Record voter consent for data processing (DPDP Act compliance).

**Auth**: Required  
**Roles**: `FIELD_AGENT` and above

**Request body**
```json
{
  "voterId": "uuid",
  "consentType": "DATA_PROCESSING",
  "method": "VERBAL",
  "language": "hi",
  "agentId": "uuid",
  "geoLocation": { "lat": 26.847, "lng": 80.946 },
  "recordedAt": "2026-05-24T10:00:00.000Z"
}
```

`consentType`: `DATA_PROCESSING|WHATSAPP_COMMUNICATION|SMS_COMMUNICATION|SURVEY`  
`method`: `VERBAL|WRITTEN|DIGITAL_CHECKBOX|OTP_VERIFIED`

**Response `201`**
```json
{
  "success": true,
  "data": {
    "consentId": "uuid",
    "voterId": "uuid",
    "status": "ACTIVE",
    "recordedAt": "2026-05-24T10:00:00.000Z",
    "expiresAt": "2027-05-24T10:00:00.000Z"
  }
}
```

---

### POST /consent/withdraw

Record voter consent withdrawal.

**Auth**: Required

**Request body**
```json
{ "voterId": "uuid", "consentType": "ALL", "reason": "Voter requested removal" }
```

**Response `200`** → consent record with status `WITHDRAWN`

---

### GET /consent/status/:voterId

**Auth**: Required

**Response `200`**
```json
{
  "success": true,
  "data": {
    "voterId": "uuid",
    "consents": [
      { "type": "DATA_PROCESSING", "status": "ACTIVE", "recordedAt": "...", "expiresAt": "..." },
      { "type": "WHATSAPP_COMMUNICATION", "status": "WITHDRAWN", "withdrawnAt": "..." }
    ]
  }
}
```

---

## 16. Audit · `/audit`

### GET /audit/logs

Get audit trail.

**Auth**: Required  
**Roles**: `CANDIDATE` and above  
**Query**: `page`, `limit`, `userId`, `action`, `resource`, `from`, `to`

**Response `200`**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "userId": "uuid",
      "userName": "Ramesh Kumar",
      "action": "PUBLISH",
      "resource": "content",
      "resourceId": "uuid",
      "ipAddress": "103.x.x.x",
      "userAgent": "Chrome/125",
      "statusCode": 201,
      "createdAt": "2026-05-24T08:00:12.000Z"
    }
  ],
  "meta": { "page": 1, "limit": 20, "total": 450, "totalPages": 23, "hasNext": true, "hasPrev": false }
}
```

---

## 17. Admin · `/admin`

> All admin endpoints require `SUPER_ADMIN` role.

### GET /admin/candidates

List all candidates across all tenants.

**Auth**: Required  
**Roles**: `SUPER_ADMIN`  
**Query**: `page`, `limit`, `planTier`, `state`, `isActive`, `search`

**Response `200`** → paginated list of candidate summaries

---

### PATCH /admin/candidates/:id/suspend

Suspend a candidate account.

**Auth**: Required  
**Roles**: `SUPER_ADMIN`

**Request body**
```json
{ "reason": "Payment fraud detected", "durationDays": 30 }
```

**Response `200`** → candidate object with `isActive: false`

---

### GET /admin/stats

Platform-wide statistics.

**Auth**: Required  
**Roles**: `SUPER_ADMIN`

**Response `200`**
```json
{
  "success": true,
  "data": {
    "totalCandidates": 245,
    "activeCandidates": 198,
    "totalVoters": 15000000,
    "totalContentPublished": 125000,
    "totalRevenue": { "mrr": 4500000, "arr": 54000000, "currency": "INR" },
    "byPlan": {
      "PLAN_1": 120, "PLAN_2": 45, "PLAN_3": 35, "PLAN_4": 5
    },
    "aiCreditsConsumedToday": 12500
  }
}
```

---

### POST /admin/announcements

Send a system announcement to all candidates.

**Auth**: Required  
**Roles**: `SUPER_ADMIN`

**Request body**
```json
{
  "title": "Scheduled maintenance on 30 May",
  "body": "The platform will be unavailable from 2:00–4:00 AM IST.",
  "type": "MAINTENANCE",
  "targetPlans": ["ALL"],
  "deliveryChannels": ["IN_APP", "EMAIL"]
}
```

**Response `201`** → announcement object

---

## 18. Webhooks · `/webhooks`

Incoming webhook endpoints for third-party services.

### POST /webhooks/razorpay

Razorpay payment events.

**Auth**: Razorpay signature validation (X-Razorpay-Signature header)

**Events handled**: `payment.captured`, `subscription.charged`, `subscription.cancelled`, `refund.processed`

**Response `200`** `{ "received": true }`

---

### POST /webhooks/meta

Meta (Facebook/Instagram) webhook events.

**Auth**: Hub signature (X-Hub-Signature-256 header)

**Events handled**: Post comments, page messages, mention alerts, publish confirmations

---

### POST /webhooks/msg91

MSG91 SMS delivery reports.

**Auth**: API key header  
**Events handled**: `DELIVERED`, `FAILED`, `REJECTED`

---

### POST /webhooks/whatsapp

360dialog WhatsApp Business API events.

**Auth**: 360dialog signature  
**Events handled**: Message delivery receipts, inbound messages (for chatbot), template status updates

---

---

## Error Reference

| HTTP | Code | Description |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Request body failed Zod schema validation |
| 400 | `INVALID_CREDENTIALS` | Wrong email/password |
| 400 | `INVALID_OTP` | OTP is wrong or expired |
| 400 | `INVALID_SIGNATURE` | Payment or webhook signature mismatch |
| 400 | `INVALID_STATUS_TRANSITION` | E.g. PUBLISHED → DRAFT not allowed |
| 400 | `CONTENT_BEING_PUBLISHED` | Cannot delete content mid-publish |
| 400 | `CHANNEL_NOT_CONNECTED` | Target channel has no OAuth token |
| 401 | `AUTHENTICATION_ERROR` | Missing or invalid Authorization header |
| 401 | `TOKEN_EXPIRED` | Access token expired — refresh required |
| 401 | `INVALID_REFRESH_TOKEN` | Refresh token is invalid or revoked |
| 401 | `TOKEN_FAMILY_REVOKED` | Token rotation violation detected |
| 402 | `AI_CREDITS_EXHAUSTED` | No AI text/image credits remaining |
| 402 | `PAYMENT_REQUIRED` | Subscription payment overdue |
| 403 | `AUTHORIZATION_ERROR` | Role insufficient for this action |
| 403 | `SILENT_PERIOD_ACTIVE` | MCC model code of conduct enforced |
| 403 | `PLAN_CHANNEL_LIMIT` | Channel not available on current plan |
| 403 | `PLAN_DOES_NOT_SUPPORT_IMAGE_AI` | Upgrade to Plan 2+ for image generation |
| 404 | `NOT_FOUND` | Resource not found (or belongs to different tenant) |
| 409 | `EMAIL_ALREADY_EXISTS` | Registration email is taken |
| 409 | `CONFLICT` | General conflict (e.g. duplicate name) |
| 409 | `CANNOT_CANCEL_NON_SCHEDULED_JOB` | Job already published or cancelled |
| 422 | `PLAN_LIMIT_REACHED` | Agent / voter / candidate count at plan ceiling |
| 429 | `RATE_LIMIT_EXCEEDED` | Too many requests — see headers for reset time |
| 500 | `INTERNAL_ERROR` | Unexpected server error (Sentry notified) |
| 502 | `EXTERNAL_SERVICE_ERROR` | Upstream API failure (Meta, Groq, Razorpay, etc.) |
| 503 | `AI_SERVICE_UNAVAILABLE` | All AI providers unavailable |

---

*Document generated from SRS v4.1 and HLD v1.0 · Last updated: 2026-05-24*
