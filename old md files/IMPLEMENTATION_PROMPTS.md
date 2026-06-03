# NetaWin — Implementation Gap Prompts

> **How to use**: Execute each prompt one by one in a Claude Code session inside the `netawin` workspace.
> Each prompt is self-contained — it tells you exactly what file(s) to create/modify, what the requirement is, and the acceptance test.
> Prompts are ordered by dependency: earlier ones are prerequisites for later ones.
>
> **Tech stack context** (for every prompt):
> - Backend: Node.js + Express + TypeScript, Prisma ORM, Supabase PostgreSQL, Upstash Redis (BullMQ), located in `nw-backend/`
> - Frontend: React 18 + Vite + TypeScript + TailwindCSS + shadcn/ui style components, React Query, Zustand, located in `nw-frontend/`
> - Auth: JWT (access 60 min + refresh 7 day), RBAC via `requireMinRole()` middleware
> - Multi-tenancy: `candidate_id` FK + `enforceTenancy` middleware on every protected route
> - Existing route prefix: `/api/v1/` (set in `nw-backend/src/app.ts`)

---

## PHASE 1 — Missing Backend API Endpoints

### PROMPT 01 — Auth: MFA (TOTP) Setup and Verify Endpoints

**Context**: The HLD requires TOTP-based MFA mandatory for SUPER_ADMIN, ADMIN, OPS roles (NFR-SEC-009). The Prisma schema has `twoFactorEnabled` and `twoFactorSecret` fields on the User model. Auth routes in `nw-backend/src/modules/auth/auth.routes.ts` are missing the MFA endpoints.

**Task**: Implement the following in `nw-backend/src/modules/auth/`:

1. Add `POST /api/v1/auth/mfa/setup` — generates a TOTP secret + QR code URI for the authenticated user. Store the secret (encrypted) in `users.twoFactorSecret`. Return `{ secret, qrCodeUri, backupCodes[] }`.
2. Add `POST /api/v1/auth/mfa/verify` — verifies a TOTP code. On success, set `users.twoFactorEnabled = true`. Return updated user profile.
3. Add `POST /api/v1/auth/mfa/disable` — disables MFA after verifying current TOTP code. Requires `CANDIDATE` min role.
4. Add `POST /api/v1/auth/mfa/validate` — validates TOTP during login (called after password/OTP login when MFA is enabled). Returns full JWT tokens on success.
5. Update the login flow in `auth.service.ts`: if user has `twoFactorEnabled = true`, return a `{ mfaRequired: true, mfaToken: <short-lived-token> }` instead of full JWT, requiring a second call to `/mfa/validate`.

**Libraries**: Use `otplib` (already a common Node.js TOTP library) or `speakeasy`. Install via `npm install otplib qrcode` in `nw-backend/`.

**Files to modify/create**:
- `nw-backend/src/modules/auth/auth.routes.ts` — add MFA routes
- `nw-backend/src/modules/auth/auth.service.ts` — add `setupMfa`, `verifyMfa`, `disableMfa`, `validateMfa`, update `login`
- `nw-backend/src/modules/auth/auth.controller.ts` — add controller methods

**Acceptance**: `POST /api/v1/auth/mfa/setup` returns a valid otpauth URI. `POST /api/v1/auth/mfa/verify` with a valid TOTP code sets `twoFactorEnabled=true` in DB.

---

### PROMPT 02 — Auth: Google and Facebook OAuth Callback Endpoints

**Context**: The HLD specifies Google/Facebook OAuth as secondary login/registration methods (Section 6.2). Current auth only supports email+password and OTP.

**Task**: Implement OAuth callback endpoints in `nw-backend/src/modules/auth/`:

1. `POST /api/v1/auth/oauth/google` — accepts `{ idToken }` from Google Sign-In client. Verify the token using Google's tokeninfo endpoint or `google-auth-library`. Find or create user by email. Return JWT tokens.
2. `POST /api/v1/auth/oauth/facebook` — accepts `{ accessToken }`. Verify via `https://graph.facebook.com/me?fields=id,name,email`. Find or create user by email. Return JWT tokens.
3. For new users created via OAuth: set a random secure password hash, mark `kycStatus = 'pending'`, and create a candidate record shell if `candidateId` doesn't exist yet.
4. Emit audit log entry for OAuth login.

**Libraries**: `npm install google-auth-library` in `nw-backend/`. Facebook uses a plain HTTPS fetch to the Graph API.

**Files to create/modify**:
- `nw-backend/src/modules/auth/auth.routes.ts`
- `nw-backend/src/modules/auth/auth.service.ts`
- `nw-backend/src/modules/auth/auth.controller.ts`

**Acceptance**: A valid Google ID token returns a JWT pair. An invalid token returns 401.

---

### PROMPT 03 — Auth: Team Invite Endpoint

**Context**: Candidates need to invite team members (Campaign Manager, Content Creator, Social Media Manager, Field Agent, Viewer) via mobile/email. The Tenancy module has team management (list/invite/update role/remove) but the Auth module lacks the invite initiation route described in the HLD (Section 6.2: `POST /v1/auth/invite`).

**Task**:

1. Add `POST /api/v1/auth/invite` (min role: `CAMPAIGN_MANAGER`) to `nw-backend/src/modules/auth/auth.routes.ts`:
   - Body: `{ mobile?: string, email?: string, role: UserRole, name: string }`
   - Generates a 6-digit invite code (store in Redis with 48h TTL, keyed `invite:<code>`)
   - Stores `{ inviterId: candidateId, role, name, mobile, email }` in Redis
   - Sends invite SMS (via `sms.service.ts`) or email (via `email.service.ts`) with the code
   - Returns `{ inviteCode, expiresAt }`
2. Add `POST /api/v1/auth/invite/accept`:
   - Body: `{ inviteCode, password }` or `{ inviteCode, otp }` 
   - Validates code from Redis, creates user with the specified role linked to the inviter's candidateId
   - Deletes invite code from Redis
   - Returns JWT tokens

**Files to modify**:
- `nw-backend/src/modules/auth/auth.routes.ts`
- `nw-backend/src/modules/auth/auth.service.ts`
- `nw-backend/src/modules/auth/auth.controller.ts`

**Acceptance**: Inviting a mobile number stores an invite in Redis and (in test mode) returns the invite code. Accepting with correct code creates a user with the invited role.

---

### PROMPT 04 — Billing: Subscription Downgrade, Cancel, Extend, and Refund Endpoints

**Context**: The HLD Section 6.8 specifies these billing endpoints that are missing from `nw-backend/src/modules/billing/billing.routes.ts`:
- `POST /subscriptions/:id/downgrade` — schedule downgrade at end of billing cycle
- `POST /subscriptions/:id/cancel` — cancel with reason; switches account to read-only after period end
- `POST /subscriptions/:id/extend` — admin: extend end_date
- `POST /refunds` — request 48-hour refund window; auto-eligibility check (no published content)
- `GET /commissions` — field staff commission history

**Task**: Add all five endpoints to billing module:

1. **Downgrade**: Set `cancelAtPeriodEnd=true` on subscription + store `pendingPlanTier` in subscription metadata. Razorpay subscription cancellation API call. Return updated subscription.
2. **Cancel**: Similar to downgrade but sets `status='CANCELLED'` after `currentPeriodEnd`. Send cancellation email.
3. **Extend** (admin only, min role `SUPER_ADMIN`): Update `currentPeriodEnd` directly. Requires `reason` field. Emit audit log.
4. **Refund**: Check eligibility (subscription age ≤ 48h AND no `PUBLISHED` publish jobs). If eligible, initiate Razorpay refund via `refunds.create()`. Store refund record, update subscription status to `CANCELLED`.
5. **Commissions**: Query subscriptions where `fieldStaffId = req.user.id`, aggregate monthly commission (15% first month, 5% renewals per HLD Section 19).

**Files to modify**:
- `nw-backend/src/modules/billing/billing.routes.ts`
- `nw-backend/src/modules/billing/billing.controller.ts`
- `nw-backend/src/modules/billing/billing.service.ts`

**Acceptance**: Cancel endpoint sets subscription status correctly. Refund endpoint returns 403 if published content exists within 48h.

---

### PROMPT 05 — Admin: Impersonation, Goodwill Credits, and OPS-Level Routes

**Context**: Current admin routes (`nw-backend/src/modules/admin/admin.routes.ts`) only allow `SUPER_ADMIN`. HLD Section 6.9 specifies OPS-accessible routes and ADMIN-level routes. Missing endpoints: impersonation, goodwill credits, moderation queue, feature flags, tickets, at-risk areas, probable candidates.

**Task**: Expand admin module:

1. **`POST /api/v1/admin/candidates/:id/impersonate`** (min role `SUPER_ADMIN`):
   - Creates a short-lived 30-minute JWT with `candidateId` set to the target, `impersonatedBy: adminUserId` claim
   - Logs dual audit event (`IMPERSONATION_STARTED`) to `audit_events`
   - Returns `{ token, expiresAt }`

2. **`POST /api/v1/admin/candidates/:id/credits`** (min role `CAMPAIGN_MANAGER` of platform team / `OPS`):
   - Body: `{ type: 'ai_credits' | 'sms', amount: number, reason: string }`
   - Increments the candidate's credit balance
   - Logs audit event

3. **`GET /api/v1/admin/moderation-queue`** (min role `OPS`):
   - Returns AI-generated content with `status='PENDING_APPROVAL'` flagged by guardrails (add a `flaggedReason` field filter to Content queries)
   - Paginated

4. **`POST /api/v1/admin/moderation-queue/:id/action`** (min role `OPS`):
   - Body: `{ action: 'approve' | 'reject', reason?: string }`
   - Updates content status accordingly

5. **`GET /api/v1/admin/feature-flags`** and **`PUT /api/v1/admin/feature-flags/:key`** (min role `SUPER_ADMIN`):
   - Read/write feature flag overrides from a `feature_flags` table (create Prisma model if not exists: `id, key, value, tenantId?, updatedAt`)

6. **`GET /api/v1/admin/at-risk-areas`** (min role `SUPER_ADMIN`):
   - Returns geo_nodes where `opportunity_index.score` dropped > 15 points in the last 7 days (compare latest vs previous `computedAt` snapshots)

**Update admin routes** to allow `OPS` role for appropriate endpoints (not just `SUPER_ADMIN`).

**Files to modify/create**:
- `nw-backend/src/modules/admin/admin.routes.ts`
- `nw-backend/src/modules/admin/admin.controller.ts`
- `nw-backend/src/modules/admin/admin.service.ts`
- Add Prisma migration for `feature_flags` table if missing

**Acceptance**: Impersonation returns a valid JWT with `impersonatedBy` claim. Feature flag GET/PUT round-trips correctly.

---

### PROMPT 06 — AI Service: Speech Generation, Image Generation, and Rewrite Endpoints

**Context**: The AI module currently has only one endpoint `POST /api/v1/ai/generate`. HLD Section 6.4 specifies four AI content endpoints. The AI service (`nw-backend/src/modules/ai/ai.service.ts`) and LLM routing logic need to be expanded.

**Task**: Add to `nw-backend/src/modules/ai/`:

1. **`POST /api/v1/ai/generate/speech`** — AI speech draft generation:
   - Body: `{ audience: string, occasion: string, localIssues: string[], language: string, durationMinutes: number }`
   - Uses Groq Llama 3.3 70B for Plans 1–3, Claude Sonnet for Plan 4
   - Returns streaming text response
   - Deducts 3 AI credits (speech costs more)

2. **`POST /api/v1/ai/generate/image`** — AI image/poster generation:
   - Body: `{ prompt: string, candidateName: string, occasion?: string, style: 'poster' | 'banner' | 'story' }`
   - Calls Stability AI REST API (`/v1/generation/stable-diffusion-xl-1024-v1-0/text-to-image`) or falls back to OpenAI DALL-E 3
   - Applies Sharp.js watermark with candidate name + "netawin.com" + timestamp before returning
   - Uploads watermarked image to Cloudflare R2 via upload service
   - Returns `{ imageUrl, creditsUsed: 5 }`

3. **`POST /api/v1/ai/generate/rewrite`** — rewrite existing text:
   - Body: `{ originalText: string, tone: 'formal' | 'emotional' | 'simple' | 'assertive', language: string }`
   - Returns rewritten text (streaming)
   - Deducts 1 AI credit

4. **Plan-tier LLM routing**: Update `ai.service.ts` to read `candidate.planTier` from the auth context and route accordingly:
   - Plan 1/2: Groq Llama 3.3 70B → OpenAI GPT-4o-mini fallback
   - Plan 3: Groq → OpenAI fallback
   - Plan 4: Anthropic Claude Sonnet → Groq fallback

**Libraries**: `npm install @anthropic-ai/sdk openai sharp` in `nw-backend/`. Stability AI via `node-fetch` or `axios`.

**Files to modify/create**:
- `nw-backend/src/modules/ai/ai.routes.ts`
- `nw-backend/src/modules/ai/ai.controller.ts`
- `nw-backend/src/modules/ai/ai.service.ts`
- `nw-backend/src/config/env.ts` — add `ANTHROPIC_API_KEY`, `OPENAI_API_KEY`, `STABILITY_API_KEY` env vars

**Acceptance**: `POST /api/v1/ai/generate/speech` returns streamed text. `POST /api/v1/ai/generate/image` returns a watermarked image URL. Credits are deducted after each call.

---

### PROMPT 07 — Geo/Opportunity: AreaWatch and AreaPlan CRUD Endpoints

**Context**: HLD Section 6.5 specifies AreaWatch and AreaPlan management endpoints that are completely missing from `nw-backend/src/modules/geo-opportunity/geo-opportunity.routes.ts`. These are core to the "long-term aspirant" use case and Profile Builder plan.

**Task**: Add to geo-opportunity module:

1. **`GET /api/v1/geo/area-watches`** — list AreaWatches for current candidate
2. **`POST /api/v1/geo/area-watches`** — create AreaWatch `{ geoNodeIds: string[], priority: 'PRIMARY'|'SECONDARY'|'EXPLORE' }`
3. **`PUT /api/v1/geo/area-watches/:id`** — update watched nodes or priority
4. **`DELETE /api/v1/geo/area-watches/:id`** — soft-deactivate (set `isActive=false`, retain data 24 months)
5. **`POST /api/v1/geo/area-watches/:id/plans`** — create AreaPlan with milestones and KPIs:
   - Body: `{ targetDate: Date, milestones: [{title, dueDate, ownerId, status}][], kpis: [{metric, targetValue, unit}][], budgetEstimate?: number }`
6. **`PUT /api/v1/geo/area-watches/:id/plans/:planId`** — update milestones/status
7. **`GET /api/v1/geo/area-watches/:id/brief`** — Daily Area Brief:
   - Returns latest opportunity index changes, intel events, and top recommendations for the watched nodes
   - Cache in Redis for 6h per `area-watch:<id>:brief`

**Prisma models needed**: Check if `AreaWatch` and `AreaPlan` models exist in `nw-backend/prisma/schema.prisma`. If not, add them and run `npx prisma migrate dev --name add-area-watch-plan`.

**Files to create/modify**:
- `nw-backend/prisma/schema.prisma` — add AreaWatch, AreaPlan models if missing
- `nw-backend/src/modules/geo-opportunity/geo-opportunity.routes.ts`
- `nw-backend/src/modules/geo-opportunity/geo-opportunity.controller.ts`
- `nw-backend/src/modules/geo-opportunity/geo-opportunity.service.ts`

**Acceptance**: Creating an AreaWatch returns the created record. The brief endpoint returns opportunity scores for all watched nodes.

---

### PROMPT 08 — Geo/Opportunity: Heatmap Tiles, Recommendations, and What-If Simulator

**Context**: HLD Section 6.5 specifies opportunity heatmap tiles, resource allocation recommendations, and a what-if simulator. These are currently missing.

**Task**:

1. **`GET /api/v1/geo/opportunity/heatmap`** — multi-level heatmap tile data:
   - Query params: `rootNodeId, level, actorType, actorId`
   - Returns array of `{ geoNodeId, name, lat, lng, score, tier, effortApplied, oppEffortGap }`
   - Cache in Redis: key `opp:heatmap:<rootNodeId>:<level>:<actorId>`, TTL 1h
   - Must render < 1.5s target (enforce Redis cache-aside pattern)

2. **`GET /api/v1/geo/opportunity/recommendations`** — Resource Allocation Recommender:
   - Returns top 10 under-served nodes (highest `opp_effort_gap` where `tier IN ('HIGH_OPPORTUNITY','SWING_FOCUS')`)
   - For the current candidate's constituency subtree

3. **`POST /api/v1/geo/opportunity/recommendations/:id/feedback`** — mark recommendation:
   - Body: `{ status: 'done' | 'snoozed' | 'not_applicable' }`
   - Stores feedback in a `recommendation_feedback` table

4. **`POST /api/v1/geo/opportunity/whatif`** — what-if simulator:
   - Body: `{ geoNodeId, hypotheticalInputs: { agentCount?: number, contentReach?: number, eventCount?: number } }`
   - Re-runs Opportunity Index computation with modified inputs (do not persist)
   - Returns `{ currentScore, projectedScore, scoreDelta, tier, projectedTier }`

5. **Ancestors + Cross-Tree endpoints** (missing from routes):
   - `GET /api/v1/geo/nodes/:id/ancestors` — walk parent chain to COUNTRY root
   - `GET /api/v1/geo/nodes/:id/children` — direct children with pagination

**Files to modify**:
- `nw-backend/src/modules/geo-opportunity/geo-opportunity.routes.ts`
- `nw-backend/src/modules/geo-opportunity/geo-opportunity.controller.ts`
- `nw-backend/src/modules/geo-opportunity/geo-opportunity.service.ts`

**Acceptance**: `/heatmap?rootNodeId=X&level=BOOTH` returns an array with scores. `/whatif` returns current and projected scores without writing to DB.

---

### PROMPT 09 — Analytics: Social Performance, Booth Heatmap, Opportunity Trend, Expenditure

**Context**: `nw-backend/src/modules/analytics/analytics.routes.ts` has basic endpoints but is missing several HLD-specified endpoints (Section 6.7): social performance, booth heatmap, opportunity trend, expenditure analytics, and campaign report PDF.

**Task**: Add to analytics module:

1. **`GET /api/v1/analytics/social`** — social media performance per channel:
   - Returns `{ channel, reach, impressions, engagement, followerGrowth, date }[]` from `PublishJob` aggregated data
   - Filter by `?dateFrom&dateTo&channel`

2. **`GET /api/v1/analytics/booths`** — booth-wise color-coded heatmap:
   - Returns `{ boothId, boothNumber, name, supporterRate, agentCount, turnoutPercent, tier }[]`
   - Joins `voters`, `agents`, `opportunity_indices` for the candidate's booths

3. **`GET /api/v1/analytics/opportunity-trend`** — opportunity index time-series:
   - Query: `?geoNodeId=X&months=12`
   - Returns `{ date, score, tier }[]` from historical `opportunity_indices` records

4. **`GET /api/v1/analytics/expenditure`** — expense summary:
   - Returns total spend vs ECI cap by category
   - Sums `expense_ledger` entries per `category`
   - Returns `{ totalSpent, eciCap, utilizationPercent, byCategory: [{category, amount}][] }`

5. **`GET /api/v1/analytics/campaign-report`** — daily campaign PDF (async):
   - Triggers BullMQ `reports` queue job
   - Returns `{ jobId, status: 'queued' }` immediately
   - PDF generation uses `pdfkit` or `puppeteer`; upload to R2; update job status

**Files to modify**:
- `nw-backend/src/modules/analytics/analytics.routes.ts`
- `nw-backend/src/modules/analytics/analytics.controller.ts`
- `nw-backend/src/modules/analytics/analytics.service.ts`

**Acceptance**: `/social` returns per-channel metrics. `/booths` returns booth-level data. `/expenditure` returns spend summary.

---

### PROMPT 10 — Voter Booths: Election-Day Mode, Turnout Reports, Voter QR Scan, Voter Slip PDFs

**Context**: HLD Section 6.6 specifies booth-specific endpoints that are missing from the agent-voter module. These are critical for the election-day experience.

**Task**: Add to `nw-backend/src/modules/agent-voter/voter.routes.ts`:

1. **`GET /api/v1/voters/booths`** — list polling booths for candidate's constituency:
   - Returns `{ boothId, boothNumber, name, address, estimatedVoters, agentCount, currentTurnout? }[]`

2. **`POST /api/v1/voters/booths/:id/checkin`** — agent GPS check-in at booth:
   - Body: `{ lat: number, lng: number, agentId: string }`
   - Validates distance from booth centroid (≤ 200m allowed)
   - Logs check-in to `agent_checkins` table (create if missing)

3. **`POST /api/v1/voters/booths/:id/turnout`** — election-day turnout report:
   - Body: `{ hour: number, estimatedTurnout: number, reportedByAgentId: string }`
   - Stores in `booth_turnout_reports` table (create if missing)
   - If `estimatedTurnout < 15%` by hour 4 (11am), trigger notification to area coordinators via notification service

4. **`POST /api/v1/voters/booths/:id/voters/:voterId/scan`** — QR scan on election day:
   - Body: `{ status: 'ARRIVED' | 'VOTED' | 'NOT_YET' }`
   - Updates `voter.electionDayStatus` field
   - Returns confirmation

5. **`POST /api/v1/voters/booths/:id/slips/generate`** — generate voter slip PDFs:
   - Enqueues async `reports` job in BullMQ
   - Returns `{ jobId }` for polling
   - PDF includes voter name, voter ID, booth number, candidate name, QR code

**Add Prisma models** for `agent_checkins` and `booth_turnout_reports` if they don't exist. Run migration.

**Files to create/modify**:
- `nw-backend/prisma/schema.prisma`
- `nw-backend/src/modules/agent-voter/voter.routes.ts`
- `nw-backend/src/modules/agent-voter/agent-voter.controller.ts`
- `nw-backend/src/modules/agent-voter/agent-voter.service.ts`

**Acceptance**: Turnout report below 15% fires a notification. QR scan updates voter status. Slip generation returns a job ID.

---

### PROMPT 11 — Expense Ledger Module (ECI-Compliant Expense Tracker)

**Context**: HLD Section 5.2.15 defines an `expense_ledger` table. The analytics module references expenditure data but there is no Expense module/routes to create/manage expense entries.

**Task**: Create a new expense module in `nw-backend/src/modules/expense/`:

1. **`GET /api/v1/expenses`** — list expenses for candidate (paginated, filter by category/date)
2. **`POST /api/v1/expenses`** — create expense entry:
   - Body: `{ date: Date, category: EciCategory, vendor: string, amount: number, eventId?: string, billUrl?: string }`
   - ECI categories: `publicity | travel | public_meetings | agents | office | miscellaneous`
3. **`PUT /api/v1/expenses/:id`** — update (only if not locked)
4. **`POST /api/v1/expenses/:id/lock`** — lock day's entries (immutable after)
5. **`GET /api/v1/expenses/summary`** — returns total by category vs. ECI ceiling (hardcoded per election type per ECI guidelines)
6. **`GET /api/v1/expenses/form26a`** — generate Form 26A draft PDF (async BullMQ job), returns job ID

**Prisma model** `expense_ledger`:
```
id, candidateId, date, category, vendor, amount, eventId?, billUrl?, locked, autoGenerated, createdAt
```
Add enum `EciCategory` to schema. Run migration.

**Files to create**:
- `nw-backend/prisma/schema.prisma` — add ExpenseLedger model + EciCategory enum
- `nw-backend/src/modules/expense/expense.routes.ts`
- `nw-backend/src/modules/expense/expense.controller.ts`
- `nw-backend/src/modules/expense/expense.service.ts`
- Register router in `nw-backend/src/app.ts` at `${api}/expenses`

**Acceptance**: Creating an expense returns it. Summary shows ECI cap utilization. Locked entries return 403 on PUT.

---

### PROMPT 12 — Inbound Webhooks: Razorpay, Meta, WhatsApp, SMS, KYC

**Context**: HLD Section 6.10.1 defines 8 inbound webhook endpoints. Currently only Razorpay webhook exists in the billing module (`POST /api/v1/billing/webhook`). The Razorpay webhook needs expansion and the others need creation.

**Task**: Create `nw-backend/src/modules/webhooks/` module:

1. **Razorpay webhook** (expand existing at `/api/v1/billing/webhook`):
   - Handle events: `payment.captured`, `payment.failed`, `refund.created`, `subscription.charged`, `subscription.cancelled`
   - Verify HMAC-SHA256 signature using `razorpay-webhook-secret`
   - `subscription.charged` → create new Invoice record, extend `currentPeriodEnd`
   - `subscription.cancelled` → set subscription status to `CANCELLED`

2. **`POST /webhooks/meta`**:
   - Handle: Page deauthorize, GDPR data-deletion callback
   - For GDPR deletion: mark candidate's social data for deletion queue
   - Verify `x-hub-signature-256` header

3. **`POST /webhooks/whatsapp`** (360dialog):
   - Handle: delivery status updates (update `publish_jobs.status`), incoming voter replies
   - Log incoming replies to a `whatsapp_messages` table (create if needed)

4. **`POST /webhooks/sms`** (MSG91):
   - Handle: delivery receipts → update `publish_jobs.status`
   - DND rejection → mark voter phone as `dndBlocked=true`

5. **`POST /webhooks/kyc`** (Digio/HyperVerge):
   - Handle: KYC session completed, documents approved/rejected
   - On approval: update `users.kycStatus='approved'`, trigger welcome notification
   - On rejection: update `users.kycStatus='rejected'`, trigger re-submission notification

**All webhook endpoints must be public** (no auth middleware) but must verify provider-specific signatures before processing.

**Files to create**:
- `nw-backend/src/modules/webhooks/webhook.routes.ts`
- `nw-backend/src/modules/webhooks/webhook.controller.ts`
- `nw-backend/src/modules/webhooks/webhook.service.ts`
- Register in `nw-backend/src/app.ts` at `/webhooks` (no auth, before auth middleware)

**Acceptance**: A POST to `/webhooks/razorpay` with valid Razorpay signature processes the event. Invalid signature returns 401.

---

### PROMPT 13 — BullMQ Workers: Full Async Job Pipeline (10 Queues)

**Context**: `nw-backend/src/workers/queues.ts` exists but only `publish.worker.ts` is implemented. The HLD Section 11 defines 10 queues with specific job types. Missing workers: analytics-ingest, notifications, reports, data-retention, opportunity-compute, kyc-webhook.

**Task**: Implement missing BullMQ workers in `nw-backend/src/workers/`:

1. **`analytics.worker.ts`** (`analytics-ingest` queue):
   - Job: `social-poll` — fetch latest stats from `publish_jobs` (reach/impressions/engagement) and aggregate daily snapshots to `analytics_snapshots` table
   - Scheduled via cron: daily at 08:00 IST

2. **`notifications.worker.ts`** (`notifications` queue):
   - Job: `renewal-reminder` — find subscriptions expiring in 30/15/7/3/1 days, send email + push notification
   - Job: `area-brief` — generate and email daily area brief for AreaWatch owners
   - Job: `low-turnout-alert` — triggered by turnout report job; send FCM + WhatsApp to area coordinators

3. **`reports.worker.ts`** (`reports` queue):
   - Job: `campaign-report-pdf` — generate daily campaign PDF using `pdfkit`, upload to R2, update job status
   - Job: `voter-slip-pdf` — generate voter slip PDFs per booth, upload to R2
   - Job: `form26a-draft` — generate ECI Form 26A PDF from expense ledger

4. **`data-retention.worker.ts`** (`data-retention` queue):
   - Job: `purge-expired-data` — soft-delete expired accounts at 270 days; voter PII purge at 90 days post-result; `ai_guardrail_logs` purge at 12 months; prospect purge at 30 days

5. **`opportunity.worker.ts`** (`opportunity-compute` queue):
   - Job: `daily-recompute` — recompute Opportunity Index for all (GeoNode, candidate) pairs; emit tier-change events to notifications queue; scheduled daily at 02:00 IST

6. **Update `queues.ts`** to export all 10 queue instances with consistent retry configs (3 attempts, exponential backoff 5s).

**Libraries**: `pdfkit`, `date-fns` (probably already installed). Check `nw-backend/package.json`.

**Files to create/modify**:
- `nw-backend/src/workers/analytics.worker.ts`
- `nw-backend/src/workers/notifications.worker.ts`
- `nw-backend/src/workers/reports.worker.ts`
- `nw-backend/src/workers/data-retention.worker.ts`
- `nw-backend/src/workers/opportunity.worker.ts`
- `nw-backend/src/workers/queues.ts` — add all queue definitions
- `nw-backend/src/server.ts` — start all workers on boot

**Acceptance**: Each worker starts without error. A `daily-recompute` job manually triggered updates `opportunity_indices.computedAt`.

---

### PROMPT 14 — Caching Strategy: Redis Cache Layer per HLD Section 12

**Context**: Redis (`nw-backend/src/config/redis.ts`) exists and is used for rate limiting and OTP. The 13 cache key patterns from HLD Section 12 are mostly unimplemented in the service layer.

**Task**: Implement cache-aside pattern for the following hot-path lookups:

1. **GeoNode metadata** — in `geo-opportunity.service.ts`: wrap `prisma.geoNode.findUnique()` with `getCached('geo:node:<id>', 24*3600, fetchFn)`.
2. **GeoNode children list** — cache key `geo:children:<parentId>:<type>`, TTL 6h.
3. **GeoNode ancestors chain** — cache key `geo:ancestors:<id>`, TTL 24h. Invalidate on admin GeoNode update.
4. **Opportunity heatmap tiles** — cache key `opp:heatmap:<root>:<level>:<actorId>`, TTL 1h. Invalidate after `opportunity-compute` job.
5. **Single node Opportunity Index** — cache key `opp:node:<nodeId>:<actorId>`, TTL 1h.
6. **Plan features** — cache key `plan:features:<planId>`, TTL 10m. Invalidate on feature flag change.
7. **Social analytics per channel per day** — cache key `analytics:social:<candidateId>:<channel>:<date>`, TTL 6h.
8. **OTP rate counter** — already in Redis: `rate:otp:<mobile>` (verify this uses Redis correctly).
9. **Session cache** — cache key `session:<userId>:<jti>`, TTL 60m.

Create or update a `nw-backend/src/utils/cache.ts` helper:
```typescript
async function getOrSet<T>(key: string, ttlSeconds: number, fetchFn: () => Promise<T>): Promise<T>
async function invalidate(key: string): Promise<void>
async function invalidatePattern(pattern: string): Promise<void>
```
Use the helper consistently across `geo-opportunity.service.ts`, `analytics.service.ts`, `billing.service.ts`.

**Files to create/modify**:
- `nw-backend/src/utils/cache.ts` — cache helper
- `nw-backend/src/modules/geo-opportunity/geo-opportunity.service.ts`
- `nw-backend/src/modules/analytics/analytics.service.ts`
- `nw-backend/src/modules/billing/billing.service.ts`

**Acceptance**: Second call to `GET /api/v1/geo/nodes/:id` returns in < 10ms (Redis hit). Cache invalidation works on update.

---

### PROMPT 15 — Rate Limiting: Plan-Tier Based Per-User Rate Limiting

**Context**: Current `nw-backend/src/middleware/rateLimiter.ts` uses a single global rate limiter. HLD Section 6.11 specifies per-plan rate limits (Plan 1/2: 300 req/min, Plan 3: 600 req/min, Plan 4: 1000 req/min, Unauthenticated: 60 req/min) enforced via Redis counters.

**Task**: Replace global rate limiter with plan-tier-aware middleware:

1. Update `nw-backend/src/middleware/rateLimiter.ts`:
   - Keep a simple IP-based limiter for unauthenticated routes (60 req/60s)
   - Add `planRateLimiter` middleware for authenticated routes: reads `req.user.planTier` from JWT, applies the correct limit using `ioredis` counters (sliding window)
   - Return proper headers: `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `Retry-After`
   - On breach: return 429 with `{ error: 'Rate limit exceeded', retryAfter, upgradePath: '/billing/plans' }`

2. Add specific limiters for sensitive endpoints:
   - AI generation: 10 req/min per user → apply in `ai.routes.ts`
   - Bulk SMS/WhatsApp: 5 req/hour per user → apply in `publishing.routes.ts`
   - OTP send: 3 req/10min per mobile → already exists, verify it uses Redis

3. Update `nw-backend/src/app.ts` to apply `planRateLimiter` after auth middleware (not globally).

**Files to modify**:
- `nw-backend/src/middleware/rateLimiter.ts`
- `nw-backend/src/app.ts`
- `nw-backend/src/modules/ai/ai.routes.ts`
- `nw-backend/src/modules/publishing/publishing.routes.ts`

**Acceptance**: A Plan 1 user hitting the API 301 times in a minute receives a 429 on the 301st request. A Plan 4 user can make 1000 requests.

---

## PHASE 2 — Frontend Pages (Replacing "Coming Soon" Placeholders)

### PROMPT 16 — Frontend: Content Studio Page (Full Implementation)

**Context**: `nw-frontend/src/router/index.tsx` routes `/dashboard/content` to a "Coming Soon" placeholder. `nw-frontend/src/pages/content/ContentPage.tsx` and `ContentCreatePage.tsx` exist but are incomplete. Services `content.service.ts` and hook `useContent.ts` exist.

**Task**: Implement the full Content Studio at `/dashboard/content`:

1. **Content List Page** (`nw-frontend/src/pages/content/ContentListPage.tsx`):
   - Table with columns: Title, Type, Channel, Status (Badge), AI Generated (icon), Created date, Actions
   - Filter bar: status, type, language, date range
   - Status badges using existing `Badge` component: DRAFT (gray), PENDING_APPROVAL (yellow), APPROVED (green), REJECTED (red)
   - Action buttons per row: Edit, Submit for Approval, Approve (if Campaign Manager), Delete

2. **Content Create/Edit Page** (`nw-frontend/src/pages/content/ContentCreatePage.tsx`):
   - Form fields: Title, Type (select), Channel(s) (multi-select), Language (select: hi/en/bn/mr/ta/te/gu/pa), Body (textarea with char count)
   - AI Generate button: opens modal with prompt input, calls `POST /api/v1/ai/generate`
   - Template picker: side panel with platform templates, click to fill body
   - Media upload zone for images/videos
   - Save as Draft / Submit for Approval buttons

3. **Wire up router**: Update `nw-frontend/src/router/index.tsx` to use real `ContentListPage` at `/dashboard/content`.

4. **Add missing service method** to `nw-frontend/src/services/content.service.ts`:
   - `submitForApproval(id: string)` → `POST /api/v1/content/:id/submit`
   - `reviewContent(id: string, action: 'approve'|'reject', comment?: string)` → `POST /api/v1/content/:id/review`

**Acceptance**: Content list renders with real data. Creating content and clicking AI Generate returns AI-generated text in the body field.

---

### PROMPT 17 — Frontend: Publishing Dashboard Page

**Context**: `/dashboard/publishing` routes to "Coming Soon". `nw-frontend/src/pages/publishing/PublishingPage.tsx` exists but is incomplete. `publishing.service.ts` and `usePublishing.ts` hook exist.

**Task**: Implement Publishing Dashboard at `/dashboard/publishing`:

1. **Channel Status Cards** (top section):
   - Shows connected channels (Facebook, Instagram, WhatsApp, etc.) with connect/disconnect buttons
   - Connected: green badge, last post time, follower count placeholder
   - Not connected: "Connect" button → opens OAuth modal (stub for now with placeholder URL)

2. **Publish Jobs Table** (main section):
   - Columns: Content Title, Channel (icon), Scheduled At, Status (Badge), Reach, Actions
   - Status badges: DRAFT, SCHEDULED (blue), PUBLISHING (yellow pulse), PUBLISHED (green), FAILED (red)
   - Failed jobs show "Retry" button → calls `POST /api/v1/publishing/:id/cancel` (cancel + recreate)
   - Filter by channel and status

3. **Schedule New Post button** → opens modal:
   - Content picker (search published/approved content)
   - Channel multi-select (only connected channels)
   - Schedule datetime picker
   - Submit calls `POST /api/v1/publishing`

4. **Broadcast Lists** (tab):
   - List of broadcast lists with voter count
   - Create new list with name + filter criteria

5. Wire up router to use real `PublishingPage`.

**Acceptance**: Channel status cards show connected channels. Publish jobs table loads with real data. Scheduling a post creates a publish job.

---

### PROMPT 18 — Frontend: Agents Management Page

**Context**: `/dashboard/agents` routes to "Coming Soon". `nw-frontend/src/pages/agents/AgentsPage.tsx` exists. Services `agent.service.ts` and `useAgents.ts` hook exist.

**Task**: Implement Agents Management at `/dashboard/agents`:

1. **Agent List Table**:
   - Columns: Name, Phone, Level (Badge: DISTRICT_INCHARGE/AREA_COORDINATOR/BOOTH_AGENT/VOLUNTEER), Zone, Booth Numbers, Status (Active/Inactive), Actions
   - Filter by level, zone, status
   - Add Agent button → slide-over form: Name, Phone, Level, Zone, Booth Numbers, Email (optional)

2. **Agent Detail Drawer** (side panel on row click):
   - Profile info, assigned booths
   - Task list for this agent with status indicators
   - Performance: completed tasks count, last check-in time

3. **Task Assignment Panel** (tab):
   - Create task form: Agent (dropdown), Task Type (DOOR_TO_DOOR/VOTER_CONTACT/BOOTH_DUTY/MATERIAL_DISTRIBUTION/SURVEY), Title, Description, Booth, Due Date
   - Task list with status filter: PENDING/IN_PROGRESS/COMPLETED/OVERDUE

4. **Voter Survey Responses** (tab):
   - Table of survey responses with voter name, top issue, will-vote, recorded-at
   - Summary bar chart: top issues distribution

5. Wire up router.

**Acceptance**: Agent list loads with real data. Adding an agent calls the API and updates the list.

---

### PROMPT 19 — Frontend: Analytics Dashboard Page

**Context**: `/dashboard/analytics` routes to "Coming Soon". `nw-frontend/src/pages/analytics/AnalyticsPage.tsx` exists. `analytics.service.ts` and `useAnalytics.ts` hook exist. `BoothIntelligencePage.tsx` already implemented.

**Task**: Implement Analytics Dashboard at `/dashboard/analytics` with tabs:

1. **Overview Tab** (default):
   - 4 stat cards: Total Voters, Contacted, Confirmed Supporters, Agents Active
   - Line chart: voter contact progress over last 30 days (use `recharts` or `chart.js`)
   - Bar chart: content published per channel last 7 days

2. **Social Tab**:
   - Channel performance cards: Reach, Impressions, Engagement per channel
   - Line chart: reach trend over selected date range
   - Filter by channel and date range
   - Data from `GET /api/v1/analytics/social`

3. **Voters Tab**:
   - Pie chart: support status distribution (CS/LS/SW/LO/OP/Unknown)
   - Bar chart: voters by age band (18-25, 26-35, 36-50, 51+)
   - Gender split bar
   - Data from `GET /api/v1/analytics/voters`

4. **Agents Tab**:
   - Agent KPI table: name, tasks assigned, completed, completion %, last active
   - Bar chart: top 10 agents by tasks completed
   - Data from `GET /api/v1/analytics/agents`

5. **Booth Intelligence Tab** (reuse `BoothIntelligencePage.tsx` component):
   - Already implemented — just embed as a tab

6. Wire up router, add tabs using existing `Tabs` component.

**Libraries**: Install `recharts` in `nw-frontend/` if not present.

**Acceptance**: Overview tab loads with real API data. Charts render with actual values.

---

### PROMPT 20 — Frontend: Settings Page (Profile, Team, Notifications, Social Connections)

**Context**: `/dashboard/settings` routes to "Coming Soon". `nw-frontend/src/pages/settings/SettingsPage.tsx` exists but empty. `settings.service.ts` exists. Tenancy service is missing from frontend.

**Task**: Implement Settings page at `/dashboard/settings` with tabs:

1. **Profile Tab**:
   - Form: Name, Phone (read-only), Bio, Photo upload (via `media.service.ts`), Slogan
   - Brand Kit: Primary Color picker, Secondary Color picker, Logo upload
   - Save via `PUT /api/v1/tenancy/profile`

2. **Team Tab**:
   - Team members table: Name, Role (badge), Email/Phone, Status, Actions (Edit Role / Remove)
   - Invite Member button → modal: Name, Email or Phone, Role selector
   - Calls `POST /api/v1/auth/invite`
   - Create `nw-frontend/src/services/tenancy.service.ts` with `getTeam()`, `inviteMember()`, `updateMemberRole()`, `removeMember()` methods

3. **Notifications Tab**:
   - Toggle groups: Email Notifications, Push Notifications, WhatsApp Notifications
   - Per-type checkboxes within each group
   - Save via `PUT /api/v1/notifications/preferences`

4. **Social Connections Tab**:
   - Cards for each channel: Facebook, Instagram, YouTube, WhatsApp, Twitter, LinkedIn, Telegram
   - Status: Connected (green) / Not Connected (gray)
   - Connect button: opens OAuth flow in a popup (use `window.open()` with callback URL)
   - Disconnect button for connected channels
   - Data from `GET /api/v1/publishing/channels`

5. **Security Tab**:
   - Change Password form
   - MFA status: Enable/Disable TOTP (QR code display on enable)
   - Active Sessions list with "Revoke" buttons
   - Data from `GET /api/v1/auth/sessions`

**Acceptance**: Profile save updates the candidate profile. Invite member sends invite. Session list shows all active sessions.

---

### PROMPT 21 — Frontend: Geo/Opportunity Heatmap Page

**Context**: No geo/opportunity heatmap page exists in the frontend. This is a core feature (HLD Section 17: "Geo Heatmap & Opportunity" in Candidate Web App). A Leaflet.js map with opportunity score overlay is required.

**Task**: Create `nw-frontend/src/pages/geo/GeoHeatmapPage.tsx`:

1. **Map Component** (main area, 70% of screen):
   - Leaflet.js map centered on candidate's constituency
   - GeoNodes rendered as colored circles: RED (HOT/HIGH), ORANGE (WARM/SWING), BLUE (COLD/LOYAL), GRAY (NEUTRAL/LOW)
   - Circle size proportional to `estimatedVoters`
   - Click on circle → opens Node Detail panel

2. **Node Detail Panel** (right sidebar, 30% of screen):
   - On node click: show Name, Level, Score (large number), Tier (badge), Effort Applied, Opp-Effort Gap
   - Sub-scores listed: Voter Density, Historical Margin, Agent Coverage, Supporter Rate
   - "Recompute" button → `POST /api/v1/geo/opportunity/recompute`
   - "Add to Watch" button → `POST /api/v1/geo/area-watches` with this node

3. **Filter Controls** (top bar):
   - Level selector: STATE/DISTRICT/CONSTITUENCY/SECTOR/BOOTH
   - Toggle: Show opportunity score / Show effort applied / Show opp-effort gap
   - Candidate filter (admin only)

4. **Recommendations Widget** (bottom strip):
   - Top 5 under-served nodes from `GET /api/v1/geo/opportunity/recommendations`
   - Each shows node name, score gap, suggested action

5. **AreaWatch List** (bottom-left panel):
   - Active watches listed; click to focus map on watched nodes

**Libraries**: `npm install leaflet react-leaflet` in `nw-frontend/`. Create `nw-frontend/src/services/geo.service.ts`.

**Add to router**: `/dashboard/geo` → `GeoHeatmapPage`
**Add to sidebar**: "Geo Intelligence" navigation item

**Acceptance**: Map renders with geo node circles. Clicking a node shows its score in the side panel. Recommendations load from API.

---

### PROMPT 22 — Frontend: Voter Import UI with Progress Tracking

**Context**: `nw-frontend/src/pages/voters/VotersPage.tsx` exists but voter bulk import UI is incomplete. The backend has `POST /api/v1/agents/voters/bulk-import` and `GET /api/v1/voters/import/:jobId` endpoints. The requirement (NFR-PERF-005) specifies 10K rows in < 60 seconds with progress WebSocket to UI.

**Task**: Enhance `VotersPage.tsx`:

1. **Import Modal** (triggered by "Import Voters" button):
   - Drag-and-drop CSV file zone
   - Download CSV template button (shows expected columns: name, phone, epicId, boothNumber, age, gender, supportStatus)
   - Column mapping step: auto-detect headers, allow manual mapping
   - Preview: show first 5 rows
   - Confirm Import button → `POST /api/v1/agents/voters/bulk-import` with file as `FormData`

2. **Import Progress Tracking**:
   - After submit, show progress bar polling `GET /api/v1/voters/import/:jobId` every 2s
   - Display: "Processing row X of Y", success count, error count
   - On completion: show summary modal with counts and any error rows

3. **Voter List Enhancements**:
   - Add filter bar: Support Status (multi-select), Booth Number, Age Band, Gender
   - Add "Export CSV" button → `GET /api/v1/agents/voters/export` with current filters
   - Inline support status update: click on status badge → dropdown to change status

4. **Voter Detail Modal** (already `VoterDetailModal.tsx` exists — enhance it):
   - Show contact log history
   - Add consent status badge
   - Quick action: Update Support Status, Record Contact

**Acceptance**: Import modal accepts a CSV, shows progress during processing, and adds voters to the list on completion.

---

### PROMPT 23 — Frontend: Billing Pages Completion (Plan Upgrade, Invoice Download, Add-Ons)

**Context**: Billing pages exist (`BillingPage.tsx`, `PlanSelectionPage.tsx`, `BillingHistoryPage.tsx`) but need Razorpay checkout integration, add-on purchase, and invoice PDF download.

**Task**: Complete billing pages:

1. **BillingPage.tsx** enhancements:
   - Current plan card: Plan name, renewal date, days remaining progress bar
   - Usage meters: AI Credits used/total, SMS used/total, Voters used/total, Agents used/total
   - "Upgrade Plan" button → navigate to `/dashboard/billing/plans`
   - "Cancel Subscription" button → confirmation modal → calls `POST /api/v1/billing/subscription/:id/cancel`

2. **PlanSelectionPage.tsx** (Razorpay checkout):
   - 7 plan cards with feature matrix from `GET /api/v1/billing/plans`
   - "Select Plan" → calls `POST /api/v1/billing/subscription/order` → returns `{ orderId, amount, currency }`
   - Load Razorpay Checkout script, open payment modal with order details
   - On success: `POST /api/v1/billing/subscription/verify` with `{ razorpayOrderId, razorpayPaymentId, razorpaySignature }`
   - Show success toast and redirect to `/dashboard/billing`

3. **Add-Ons Panel** (new section in BillingPage):
   - Cards: AI Credits Pack (100/500/1000), SMS Credits, Image Generation Credits
   - Each with quantity selector and "Buy Now" → Razorpay flow via `POST /api/v1/billing/addons/order`

4. **BillingHistoryPage.tsx**:
   - Invoice table: Number, Date, Description, Amount, Status, Download PDF button
   - Download: `GET /api/v1/billing/invoices/:id/download` → triggers file download

**Libraries**: Load Razorpay checkout from CDN (`https://checkout.razorpay.com/v1/checkout.js`) dynamically.

**Acceptance**: Clicking "Buy Plan 2" opens Razorpay modal. Successful mock payment updates subscription. Invoice download returns PDF blob.

---

### PROMPT 24 — Frontend: Election Day Mode UI

**Context**: HLD Section 8.3 describes Election Day Mode as a distinct UI state. No election-day page exists in the frontend. Backend turnout/QR scan endpoints are to be implemented in Prompt 10.

**Task**: Create `nw-frontend/src/pages/election-day/ElectionDayPage.tsx`:

1. **Election Day Dashboard** (shown when `campaignStatus = 'ELECTION_DAY'` or polling date is today):
   - Header banner: "ELECTION DAY — [Constituency Name]" with live clock
   - Overall constituency turnout meter: large progress bar, updates every 2 min via polling

2. **Booth Grid** (main section):
   - Grid of booth cards, each showing:
     - Booth number and name
     - Turnout % (color-coded: < 15% = red, 15-40% = yellow, > 40% = green)
     - Agent on duty (name + phone)
     - "Mark Turnout" button → modal with hour + estimated turnout fields
   - Red badge on booths with no agent assigned

3. **Low Turnout Alert Banner**:
   - If any booth < 15% by 11am → show red banner with booth list and "Send Alert" button
   - Alert → calls notification service to send FCM/WhatsApp to area coordinators (via `POST /api/v1/notifications/`)

4. **Quick Actions Panel**:
   - "Generate Voter Slips" button → `POST /api/v1/voters/booths/:id/slips/generate` → show download link when ready
   - "Field Checkin Map" → shows agent GPS positions on mini Leaflet map

5. **Add to router**: `/dashboard/election-day` → `ElectionDayPage`
   **Add to sidebar**: "Election Day" item (visible only when election date is within 7 days or campaign status is `ELECTION_DAY`)

**Acceptance**: Booth grid renders with real data. Marking turnout updates the booth card in real-time.

---

## PHASE 3 — New Feature Implementations

### PROMPT 25 — KYC Integration: Digio/HyperVerge Flow

**Context**: HLD Section 10.1 specifies KYC via Digio or HyperVerge. The `kycStatus` field on User exists. The KYC webhook handler (Prompt 12) processes results. This prompt implements the KYC submission flow.

**Task**:

**Backend** — Add to `nw-backend/src/modules/auth/`:
1. `POST /api/v1/auth/kyc/initiate` — create a KYC session with Digio API:
   - Call Digio `POST https://api.digio.in/client/kyc/create_request` with candidate details
   - Store returned `sessionId` in user record (`kycSessionId` field — add to Prisma schema)
   - Return `{ sessionUrl, sessionId }` for frontend redirect
2. `GET /api/v1/auth/kyc/status` — return `{ kycStatus, kycSessionId, rejectionReason? }`

**Frontend** — Add KYC flow to `RegisterPage.tsx` after payment success:
1. Step 4 "KYC Verification":
   - Display "Complete KYC to activate your account" card
   - "Start KYC" button → calls `/auth/kyc/initiate` → redirects to Digio session URL in same tab
   - On return (detected via URL param `?kyc=completed`): poll `/auth/kyc/status` every 3s until not `pending`
   - Show success state (green check) or failure (red X with reason) accordingly
2. Block access to dashboard if `kycStatus !== 'approved'` in `ProtectedRoute.tsx`

**Files to modify**:
- `nw-backend/prisma/schema.prisma` — add `kycSessionId` to User
- `nw-backend/src/modules/auth/auth.routes.ts`, `auth.service.ts`, `auth.controller.ts`
- `nw-frontend/src/pages/auth/RegisterPage.tsx`
- `nw-frontend/src/components/auth/ProtectedRoute.tsx`

**Acceptance**: KYC initiate returns a session URL. Status polling returns current `kycStatus`.

---

### PROMPT 26 — Notification Center: Full Notification Feed + Preferences

**Context**: `NotificationCenter.tsx` component exists in `nw-frontend/src/components/common/`. The notification service and hooks exist. But there is no dedicated notification page, and the bell icon in the header doesn't fully integrate with the backend notification feed.

**Task**:

**Frontend**:
1. Wire `NotificationCenter.tsx` to backend: on mount, `GET /api/v1/notifications` + `GET /api/v1/notifications/unread-count` using `useNotifications` hook.
2. Mark individual notification as read on click via `POST /api/v1/notifications/read` with `ids: [id]`.
3. "Mark all read" button → `POST /api/v1/notifications/read-all`.
4. Delete notification via `DELETE /api/v1/notifications/:id`.
5. Type-specific icons: PUBLISH_SUCCESS (green check), PUBLISH_FAILED (red X), AI_CREDIT_LOW (yellow warning), SUBSCRIPTION_EXPIRING (orange clock), AGENT_TASK_OVERDUE (blue task), BOOTH_TURNOUT_ALERT (red siren).
6. Add WebSocket real-time notifications: connect to `nw-backend/src/services/socket.service.ts` via `useSocket` hook (already exists); listen for `notification:new` event; increment unread badge; prepend to notification list.

**Backend**:
7. In `nw-backend/src/services/socket.service.ts`, add `emitToUser(userId, 'notification:new', notificationPayload)` method.
8. Call `emitToUser` from `notification.service.ts` after every `createNotification()` call.

**Files to modify**:
- `nw-frontend/src/components/common/NotificationCenter.tsx`
- `nw-frontend/src/hooks/useNotifications.ts`
- `nw-backend/src/services/socket.service.ts`
- `nw-backend/src/modules/notification/notification.service.ts`

**Acceptance**: New notification from backend appears in the notification bell within 2 seconds via WebSocket. Unread count badge decrements on mark-as-read.

---

### PROMPT 27 — Outbound Webhooks: HMAC-Signed Delivery to Plan 4 Partners

**Context**: HLD Section 6.10.2 specifies outbound webhooks for Plan 4 customers (public API access). Events: subscription lifecycle, content published, candidate suspended, opportunity tier changed. These are completely unimplemented.

**Task**: Create `nw-backend/src/modules/webhooks/outbound.service.ts`:

1. **Partner Webhook Registry**: Add `webhook_subscriptions` Prisma model:
   ```
   id, candidateId, targetUrl, signingSecret, events: String[], isActive, createdAt
   ```
   Add migration.

2. **`OutboundWebhookService.dispatch(event, payload)`**:
   - Find all active `webhook_subscriptions` for `candidateId` that include this `event`
   - For each: build `{ event, data: payload, timestamp, webhookId }`
   - Sign with HMAC-SHA256 using `signingSecret`
   - POST to `targetUrl` with `X-NetaWin-Signature` header
   - On failure: exponential backoff retry (3 attempts, 5s/10s/20s)
   - After all retries fail: write to DLQ Redis key `webhook:dlq:<webhookSubId>:<timestamp>`
   - Log delivery attempts to `webhook_delivery_log` table

3. **Trigger dispatch** from:
   - `billing.service.ts` on subscription created/renewed/expired → `dispatch('subscription.created', ...)`
   - `publishing.service.ts` on job status → `posted` → `dispatch('content.published', ...)`
   - `admin.service.ts` on candidate suspended → `dispatch('candidate.suspended', ...)`
   - `geo-opportunity.service.ts` on tier change → `dispatch('opportunity.tier_changed', ...)`

4. **Admin routes** for webhook management (Plan 4 self-service):
   - `GET /api/v1/webhooks/subscriptions`
   - `POST /api/v1/webhooks/subscriptions`
   - `DELETE /api/v1/webhooks/subscriptions/:id`
   - `GET /api/v1/webhooks/subscriptions/:id/logs`
   - `POST /api/v1/webhooks/subscriptions/:id/dlq/replay`

**Acceptance**: A webhook subscription receives `subscription.created` event within 5 seconds of a new subscription being created.

---

### PROMPT 28 — AI Guardrails Pipeline

**Context**: HLD Section 7.3 defines 7 guardrails: fact-grounding, unverifiable specifics detection, hate-speech classification, MCC silent-period enforcement, opposing-face detection, AI watermarking, TTS disclosure. Only the credit check exists currently.

**Task**: Implement guardrails in `nw-backend/src/modules/ai/`:

1. **MCC Silent-Period Check** (highest priority — block before LLM call):
   - In `ai.service.ts`: before calling any LLM, check if candidate's constituency has an active `SILENT_PERIOD` calendar event in `nw-backend/src/modules/campaign/`
   - If active: throw `{ code: 'SILENT_PERIOD_BLOCKED', message: 'Content generation blocked during MCC silent period' }`

2. **Fact-Grounding Check** (post-generation):
   - Extract all numbers, dates, percentages from generated text using regex
   - Check each against `candidate.knowledge_base` JSONB (manifesto points, achievements)
   - Replace unverifiable ones with `{{unverified_stat}}` placeholder
   - Return a `warnings` array listing unverified items

3. **Hate Speech Classifier** (post-generation):
   - Use a secondary LLM call: prompt Groq with `"Classify the following political text for hate speech, communal incitement, or personal attacks. Respond with: SAFE | FLAG | BLOCK"` + the generated text
   - On `FLAG`: add to `ai_guardrail_logs` with `decision='FLAGGED'`, return content with `flagged=true`
   - On `BLOCK`: add to `ai_guardrail_logs` with `decision='BLOCKED'`, throw error

4. **AI Guardrail Log**: Create `ai_guardrail_logs` Prisma model if missing:
   ```
   id, candidateId, promptHash, model, outputHash, decision, reason, ts
   ```
   Log every generation with hash (SHA-256) of prompt + output.

5. **AI Watermarking for images** (in image generation endpoint from Prompt 06):
   - After generating image, use `sharp` to composite a semi-transparent "NETAWIN.COM" + timestamp watermark
   - Already referenced in Prompt 06 — ensure it's implemented

**Files to modify**:
- `nw-backend/src/modules/ai/ai.service.ts` — add guardrail pipeline
- `nw-backend/prisma/schema.prisma` — add `AiGuardrailLog` model
- `nw-backend/src/modules/ai/ai.controller.ts` — return `warnings` + `flagged` in response

**Acceptance**: Generating content during a silent-period calendar event returns 403 with `SILENT_PERIOD_BLOCKED`. Text with unverified numbers returns warnings array.

---

### PROMPT 29 — DPDP Consent Self-Service Portal Routes

**Context**: HLD specifies a voter self-service portal at `consent.netawin.com` (Section 17). This is a separate Next.js app (out of scope for now), but the backend API routes for voter self-service consent management are missing.

**Task**: Add public (unauthenticated by voter, verified by OTP) consent routes:

1. **`POST /api/v1/consent/portal/verify`** (public):
   - Body: `{ mobile: string }` → sends OTP to voter's mobile
   - Returns `{ verificationToken }` (short-lived 15min JWT)

2. **`POST /api/v1/consent/portal/verify/confirm`** (public):
   - Body: `{ verificationToken, otp }` → returns `{ consentToken }` valid 60 min (contains `voterId`)

3. **`GET /api/v1/consent/portal/my-consents`** (consentToken auth):
   - Returns all active consents for this voter across all candidates
   - Each consent: `{ candidateId, candidateName, purpose, channel, grantedAt, expiresAt }`

4. **`POST /api/v1/consent/portal/withdraw/:consentId`** (consentToken auth):
   - Sets `withdrawn_at = now()` on consent record
   - Queues WhatsApp/SMS confirmation to voter

5. **`POST /api/v1/consent/portal/data-request`** (consentToken auth):
   - Returns voter's own PII stored by a specific candidate
   - Body: `{ candidateId }`
   - Returns `{ name, phone, address, supportStatus, contactLog, consentHistory }`

6. **`POST /api/v1/consent/portal/erasure-request`** (consentToken auth):
   - Creates erasure request (72h SLA)
   - Body: `{ candidateId, reason }`
   - Enqueues `data-retention` BullMQ job for DPDP erasure processing

**Add public consent routes to app.ts** without `authenticate`/`enforceTenancy` middleware.

**Acceptance**: Voter OTP flow works and returns consent list. Withdrawal sets `withdrawn_at` in DB.

---

### PROMPT 30 — Press Releases and Media Clippings Module

**Context**: HLD Section 5.1 mentions `press_releases` and `press_clippings` as entities in the ER diagram. These are missing from the schema and routes.

**Task**: Create Press module in `nw-backend/src/modules/press/`:

**Prisma models** (add to schema + migrate):
```
PressRelease: id, candidateId, title, body, mediaUrls[], publishedAt?, isPublic, createdAt
PressClipping: id, candidateId, url, headline, source, publicationDate, sentiment(POSITIVE|NEUTRAL|NEGATIVE), notes, createdAt
```

**Routes** at `/api/v1/press/`:
1. `GET /releases` — list press releases (paginated)
2. `POST /releases` — create press release (min role: CAMPAIGN_MANAGER)
3. `GET /releases/:id` — get single
4. `PUT /releases/:id` — update
5. `DELETE /releases/:id` — soft delete
6. `POST /releases/:id/publish` — set `publishedAt = now()`, `isPublic = true`
7. `GET /clippings` — list media clippings (paginated)
8. `POST /clippings` — add clipping manually (URL, headline, source, sentiment)
9. `DELETE /clippings/:id` — delete

Register at `${api}/press` in `app.ts`.

**Frontend**: Add minimal Press section to `ContentListPage.tsx` as a third tab after Content and Templates showing press releases table + add button.

**Acceptance**: Creating a press release returns it. Publishing sets `publishedAt`. Clippings list is paginated.

---

### PROMPT 31 — Campaign Detail Page: Calendar View + Task Board

**Context**: `nw-frontend/src/pages/campaigns/CampaignDetailPage.tsx` exists but is basic. The campaign module has calendar events. Users need a proper campaign workspace with event calendar and task board.

**Task**: Enhance `CampaignDetailPage.tsx`:

1. **Campaign Header**:
   - Campaign title, status badge, date range, budget used/total
   - Edit Campaign button → inline form

2. **Calendar View Tab** (main tab):
   - Monthly/weekly calendar grid
   - Events rendered as colored blocks: RALLY (red), DOOR_TO_DOOR (blue), MILESTONE (purple), SILENT_PERIOD (gray), POLLING_DAY (gold)
   - Click date → "Add Event" slide-over: type, title, date, time, venue, description
   - Click event → edit/delete

3. **Task Board Tab** (Kanban):
   - 4 columns: PENDING / IN_PROGRESS / COMPLETED / OVERDUE
   - Task cards show: title, agent assigned, booth number, due date
   - Drag-and-drop to move between columns (use `@dnd-kit/core`)
   - "Add Task" button per column

4. **Analytics Tab**:
   - Campaign-scoped metrics: content published, reach, agents active
   - Progress vs planned dates

**Libraries**: Install `@dnd-kit/core @dnd-kit/sortable` in `nw-frontend/`. Build a minimal calendar grid using CSS grid (no heavy library needed).

**Acceptance**: Calendar shows campaign events. Tasks can be created and moved between kanban columns.

---

### PROMPT 32 — Admin Panel: Candidate Management, Moderation Queue, Feature Flags UI

**Context**: `nw-frontend/src/hooks/ManagePlanFeaturesPage.tsx` exists in hooks folder (likely a misplaced page). An Admin panel with more functionality is needed for SUPER_ADMIN/OPS roles. The backend admin endpoints exist (from Prompt 05 additions).

**Task**: Create admin pages in `nw-frontend/src/pages/admin/`:

1. **`AdminDashboardPage.tsx`** at `/dashboard/admin`:
   - Platform KPIs from `GET /api/v1/admin/stats`: total candidates, active subscriptions, MRR, content published today
   - Quick action cards: "View Moderation Queue", "Feature Flags", "At-Risk Areas"

2. **`CandidateListPage.tsx`** at `/dashboard/admin/candidates`:
   - Table: Name, Election Type, Plan, Status, Registered, KYC Status, Actions
   - Filter by plan, status, election type
   - Actions: View Detail, Suspend, Impersonate, Add Credits

3. **`ModerationQueuePage.tsx`** at `/dashboard/admin/moderation`:
   - Table of flagged AI content: Candidate, Content Type, Flagged Reason, Preview, Actions (Approve/Reject)
   - Approve/Reject buttons call `POST /api/v1/admin/moderation-queue/:id/action`

4. **`FeatureFlagsPage.tsx`** at `/dashboard/admin/feature-flags`:
   - Table of all feature flags: Key, Description, Current Value (toggle switch), Last Updated
   - Toggle calls `PUT /api/v1/admin/feature-flags/:key`

5. **Sidebar**: Add "Admin" section visible only when `user.role === 'SUPER_ADMIN' || 'OPS'` in `nw-frontend/src/components/layout/Sidebar.tsx`.

6. **Move** `ManagePlanFeaturesPage.tsx` from `hooks/` to `pages/admin/ManagePlanFeaturesPage.tsx`. Update imports.

**Acceptance**: Admin dashboard loads KPIs. Toggling a feature flag updates it via API. Moderation queue shows flagged content.

---

### PROMPT 33 — Mobile App Foundation: React Native / Expo Setup

**Context**: HLD Section 17 specifies a React Native / Expo mobile app for the Candidate (content approval, analytics) and Agent (GPS check-in, voter feedback, election-day). No mobile app exists yet.

**Task**: Initialize the mobile app in `nw-mobile/`:

1. **Scaffold**: Run `npx create-expo-app nw-mobile --template blank-typescript` in the workspace root.
2. **Core dependencies**: Install `@react-navigation/native`, `@react-navigation/stack`, `@react-navigation/bottom-tabs`, `@tanstack/react-query`, `zustand`, `axios`, `expo-secure-store`, `expo-location`, `expo-camera` (for QR scan), `nativewind`.
3. **Project structure**:
   ```
   nw-mobile/src/
     screens/         (auth, dashboard, content, agents, election-day)
     navigation/      (AppNavigator, AuthNavigator)
     services/        (api.ts, auth.service.ts, voter.service.ts)
     store/           (auth.store.ts)
     components/      (shared UI)
   ```
4. **Auth flow screens**:
   - `LoginScreen`: Email + Password fields, Login button, calls `/api/v1/auth/login`
   - `OTPScreen`: Mobile number input + OTP verify, calls `/api/v1/auth/otp/request` + `/auth/otp/verify`
   - Store JWT in `expo-secure-store`
5. **Bottom tab navigator** (after login):
   - Home (dashboard summary), Content (approval queue), Voters, Agents (if CAMPAIGN_MANAGER), Election Day
6. **API service** (`services/api.ts`): axios instance with base URL from `expo-constants`, auto-attach JWT from store, 401 interceptor → refresh token.
7. **Update `nw-backend/.env.example`** to add `MOBILE_BUNDLE_ID` if needed for push notifications.

**Acceptance**: Mobile app boots in Expo Go, shows login screen, authenticates via API, and navigates to dashboard tab.

---

### PROMPT 34 — Performance: Voter CSV Import BullMQ Streaming + Progress WebSocket

**Context**: NFR-PERF-005 requires 10K voter CSV import in < 60 seconds with progress WebSocket to UI. Current bulk import in `agent-voter.service.ts` is likely synchronous.

**Task**: Implement streaming CSV import with real-time progress:

**Backend**:
1. Update `POST /api/v1/agents/voters/bulk-import`:
   - Accept multipart file upload
   - Immediately enqueue a BullMQ job in a new `voter-import` queue: `{ candidateId, filePath }`
   - Return `{ jobId }` immediately (do not wait for processing)

2. Create `nw-backend/src/workers/voter-import.worker.ts`:
   - Use `papa parse` streaming on the file
   - Batch-insert 500 rows per `prisma.voter.createMany()` transaction
   - After each batch: emit progress via Socket.io `io.to(candidateId).emit('import:progress', { processed, total, errors })`
   - On completion: emit `import:complete`, enqueue notification job

3. Add `GET /api/v1/voters/import/:jobId` — returns `{ status, processed, total, errors[] }` from BullMQ job state.

**Frontend** (already covered in Prompt 22 but specify WebSocket part):
4. In `VotersPage.tsx` import modal: after submit, connect to Socket.io and listen for `import:progress` and `import:complete` events for the current candidateId.
5. Show real-time progress bar without polling.

**Libraries**: `npm install papaparse @types/papaparse socket.io-client` in `nw-frontend/`.

**Acceptance**: 1000-row CSV import completes with real-time progress updates. Import completes in < 15 seconds for 1K rows.

---

### PROMPT 35 — Security Hardening: CSRF, Idempotency Keys, Security Headers Review

**Context**: HLD NFR-SEC-005 requires OWASP Top 10 mitigations. Some items need implementation: CSRF tokens on state-changing forms, Idempotency-Key on POST endpoints, PII exclusion from logs.

**Task**:

**Backend**:
1. **Idempotency Keys**: Add `idempotencyKey` middleware (`nw-backend/src/middleware/idempotency.ts`):
   - On POST requests with `Idempotency-Key` header: check Redis for cached response at `idempotency:<userId>:<key>`
   - If found: return cached response (200)
   - If not found: process request, cache response for 24h
   - Apply to: `/billing/subscription/order`, `/billing/addons/order`, `/publishing` (schedule job)

2. **PII Exclusion from Logs**: Update `nw-backend/src/middleware/requestLogger.ts`:
   - Strip `phone`, `mobile`, `email`, `epicId`, `aadhaar` from request body before logging
   - Create a `sanitizeForLog(obj)` helper in `utils/logger.ts`

3. **Structured Error Sanitization**: Update `nw-backend/src/middleware/errorHandler.ts`:
   - In production, never return stack traces or internal error details to client
   - Ensure RFC 7807 format: `{ type, title, status, detail, instance }` — verify this is already the case

4. **Frontend CSRF**: For state-changing forms that don't use JWT headers (e.g., public pages):
   - Add `X-Requested-With: XMLHttpRequest` header in `nw-frontend/src/services/api.ts` for all requests
   - This signals AJAX request to backend CORS middleware

5. **Content-Security-Policy review**: Check `nw-backend/src/app.ts` CSP headers — add `connect-src` to allow Railway + Supabase origins.

6. **HTTP-only cookie for refresh token**: Verify `nw-backend/src/modules/auth/auth.service.ts` sends refresh token as `httpOnly Secure SameSite=Strict` cookie, not in response body. If in body, migrate to cookie.

**Acceptance**: POST to billing with duplicate Idempotency-Key returns the same response without double-processing. Logs do not contain phone numbers.

---

### PROMPT 36 — Observability: Sentry Integration, Structured Logging, Health Checks Enhancement

**Context**: HLD Section 16 specifies Sentry for error tracking, BetterStack Logtail for structured logs, and synthetic health checks. Partial implementation exists in `nw-backend/src/utils/logger.ts` and `nw-backend/src/routes/health.ts`.

**Task**:

**Backend**:
1. **Sentry**: Install `@sentry/node` in `nw-backend/`. Initialize in `nw-backend/src/server.ts` before all middleware:
   ```typescript
   Sentry.init({ dsn: env.SENTRY_DSN, environment: env.NODE_ENV, tracesSampleRate: 0.1 });
   ```
   Add Sentry error handler after `errorHandler` middleware in `app.ts`. Capture unhandled exceptions.

2. **Structured Logging enhancements**: Update `nw-backend/src/utils/logger.ts`:
   - Add `correlation_id` (from `X-Request-ID` header) to every log line
   - Add `tenant_id`, `route`, `duration_ms`, `status_code` to request logs
   - Ensure PII fields are excluded (from Prompt 35)

3. **Enhanced Health Check** (`nw-backend/src/routes/health.ts`):
   - `GET /health` — basic liveness (already exists)
   - `GET /health/ready` — readiness: check Postgres connection (`SELECT 1`), Redis ping, returns 503 if either fails
   - `GET /health/live` — liveness only
   - Return `{ status: 'healthy'|'degraded', services: { postgres, redis, timestamp } }`

4. **Frontend Sentry**: Install `@sentry/react` in `nw-frontend/`. Initialize in `nw-frontend/src/main.tsx`:
   ```typescript
   Sentry.init({ dsn: env.VITE_SENTRY_DSN, integrations: [new Sentry.BrowserTracing()] });
   ```
   Wrap App in `Sentry.ErrorBoundary`.

5. **Add env vars** to `nw-backend/.env.example` and `nw-frontend/.env.example`: `SENTRY_DSN`, `VITE_SENTRY_DSN`.

**Acceptance**: An intentional error in a route is captured in Sentry. `/health/ready` returns 503 when Redis is disconnected.

---

## PHASE 4 — Integration and Polish

### PROMPT 37 — Publishing: Real Channel Adapter Implementation (Facebook + WhatsApp)

**Context**: Publishing module has the scheduling infrastructure but `nw-backend/src/workers/publish.worker.ts` lacks real channel adapter implementations. HLD Section 8.2 defines the `ChannelAdapter` interface with 12 implementations. This prompt covers the two highest-priority adapters.

**Task**: Implement two channel adapters in `nw-backend/src/modules/publishing/adapters/`:

1. **`FacebookAdapter.ts`** implementing `ChannelAdapter`:
   - `send()`: POST to Meta Graph API `/{pageId}/feed` with `{ message, link?, scheduled_publish_time? }`. Use candidate's decrypted Facebook OAuth token.
   - `getDeliveryStatus()`: GET `/{postId}?fields=id,message,created_time,insights`
   - Handle token expiry: if 401 from Meta → mark `channelConfig.isActive = false`, notify candidate
   - Return `{ externalId, externalUrl, providerResponse }`

2. **`WhatsAppAdapter.ts`** (360dialog) implementing `ChannelAdapter`:
   - `send()`: POST to 360dialog `/v1/messages` with approved template + broadcast list phone numbers
   - Handle DLT template pre-registration check
   - Parse delivery status from webhook (set in Prompt 12)
   - Respect daily message limits

3. **ProviderRegistry** (`nw-backend/src/modules/publishing/provider-registry.ts`):
   - Map `PublishChannel` enum to adapter instance
   - Health check: mark adapter unhealthy if 3 consecutive failures
   - Get healthy adapter for channel: `registry.getAdapter('FACEBOOK')`

4. **Update `publish.worker.ts`**:
   - Replace stub with actual registry lookup + adapter call
   - On success: update `publishJob.status = 'PUBLISHED'`, store `externalId`, `externalUrl`
   - On failure: increment `retryCount`, re-queue with backoff; after 3 failures → `status = 'FAILED'`, alert Ops

**Files to create**:
- `nw-backend/src/modules/publishing/adapters/facebook.adapter.ts`
- `nw-backend/src/modules/publishing/adapters/whatsapp.adapter.ts`
- `nw-backend/src/modules/publishing/adapters/index.ts`
- `nw-backend/src/modules/publishing/provider-registry.ts`
- Update `nw-backend/src/workers/publish.worker.ts`

**Acceptance**: A scheduled Facebook publish job uses the adapter. Failed jobs retry 3 times before moving to DLQ.

---

### PROMPT 38 — Database: Missing Prisma Migrations for Full Schema

**Context**: The Prisma schema in `nw-backend/prisma/schema.prisma` may be missing models referenced in the seed file and HLD. Prompts throughout this file add new models. This prompt does a comprehensive schema audit and adds all remaining missing models.

**Task**: Review `nw-backend/prisma/schema.prisma` and add any missing models:

1. **`AreaWatch`** and **`AreaPlan`** (from Prompt 07)
2. **`AgentCheckin`** (from Prompt 10): `id, candidateId, agentId, geoNodeId, lat, lng, checkedInAt`
3. **`BoothTurnoutReport`** (from Prompt 10): `id, candidateId, geoNodeId, hour, estimatedTurnout, reportedByAgentId, reportedAt`
4. **`ExpenseLedger`** (from Prompt 11): `id, candidateId, date, category, vendor, amount, eventId?, billUrl?, locked, autoGenerated`
5. **`WebhookSubscription`** and **`WebhookDeliveryLog`** (from Prompt 27)
6. **`FeatureFlag`** (from Prompt 05): `id, key, description, defaultValue, tenantId?, value, updatedAt`
7. **`AiGuardrailLog`** (from Prompt 28): `id, candidateId, promptHash, model, outputHash, decision, reason, ts`
8. **`PressRelease`** and **`PressClipping`** (from Prompt 30)
9. **`RecommendationFeedback`** (from Prompt 08): `id, candidateId, geoNodeId, status, createdAt`
10. **`VoterElectionDayStatus`** field on `Voter`: `electionDayStatus Enum? (ARRIVED|VOTED|NOT_YET)`

**Steps**:
1. Add all missing models to `nw-backend/prisma/schema.prisma`
2. Run `npx prisma migrate dev --name add-missing-models` in `nw-backend/`
3. Run `npx prisma generate`
4. Verify `npx prisma validate` passes

**Acceptance**: `npx prisma migrate dev` succeeds. `npx prisma validate` passes with no errors.

---

### PROMPT 39 — Frontend: Complete Router, Sidebar Navigation, and Route Guards

**Context**: `nw-frontend/src/router/index.tsx` still has "Coming Soon" placeholders and is missing many routes added by earlier prompts. The sidebar needs all new navigation items. Role-based route access needs to be enforced.

**Task**: Comprehensive router + sidebar update:

1. **Update `nw-frontend/src/router/index.tsx`** — replace ALL "Coming Soon" placeholders with real pages:
   - `/dashboard/content` → `ContentListPage` (Prompt 16)
   - `/dashboard/content/new` → `ContentCreatePage`
   - `/dashboard/publishing` → `PublishingPage` (Prompt 17)
   - `/dashboard/agents` → `AgentsPage` (Prompt 18)
   - `/dashboard/analytics` → `AnalyticsPage` (Prompt 19)
   - `/dashboard/settings` → `SettingsPage` (Prompt 20)
   - `/dashboard/geo` → `GeoHeatmapPage` (Prompt 21)
   - `/dashboard/election-day` → `ElectionDayPage` (Prompt 24)
   - `/dashboard/expenses` → `ExpensePage`
   - `/dashboard/press` → `PressPage`
   - `/dashboard/campaigns/:id` → `CampaignDetailPage` (Prompt 31)
   - `/dashboard/admin` → `AdminDashboardPage` (Prompt 32)
   - `/dashboard/admin/candidates` → `CandidateListPage`
   - `/dashboard/admin/moderation` → `ModerationQueuePage`
   - `/dashboard/admin/feature-flags` → `FeatureFlagsPage`

2. **Update `nw-frontend/src/components/layout/Sidebar.tsx`**:
   - Add all navigation items with icons
   - Group: Campaign, Content & AI, Voters & Agents, Analytics & Geo, Billing, Admin (conditional)
   - Conditional rendering: "Election Day" only near polling date, "Admin" only for SUPER_ADMIN/OPS

3. **Add role-based route guards** in `nw-frontend/src/components/auth/ProtectedRoute.tsx`:
   - Add `requiredRole?: UserRole` prop
   - Redirect to `/dashboard` if user's role is insufficient
   - Wrap admin routes with `requiredRole="SUPER_ADMIN"`

4. **Update `CampaignListPage`** to have a "View" button linking to `/dashboard/campaigns/:id`.

**Acceptance**: All sidebar items navigate to real pages. Admin routes redirect non-admin users.

---

### PROMPT 40 — CI/CD: GitHub Actions Workflow for Backend and Frontend

**Context**: `.github/` directory exists in the workspace root but CI/CD is not yet configured. HLD Section 15 specifies GitHub Actions CI/CD pushing to Railway (backend) + Vercel (frontend).

**Task**: Create GitHub Actions workflows in `.github/workflows/`:

1. **`backend.yml`** — triggered on push to `main` and PR to `main`:
   ```yaml
   jobs:
     test:
       - Install deps (npm ci)
       - Run TypeScript check (npx tsc --noEmit)
       - Run tests (npm test in nw-backend/)
     deploy:
       needs: test
       if: github.ref == 'refs/heads/main'
       - Deploy to Railway (railway up --service api)
   ```

2. **`frontend.yml`** — triggered on push to `main` and PR to `main`:
   ```yaml
   jobs:
     test:
       - Install deps (npm ci)
       - Run TypeScript check
       - Run Vitest tests
     lighthouse:
       - Build (npm run build)
       - Run Lighthouse CI (lhci autorun)
       - Assert: performance ≥ 90
   ```

3. **`security.yml`** — weekly schedule + on PR:
   ```yaml
   jobs:
     audit:
       - npm audit --audit-level=high in both nw-backend/ and nw-frontend/
       - Fail PR if high/critical vulnerabilities found
   ```

4. **Create `.github/dependabot.yml`** — enable weekly Dependabot updates for both npm packages.

5. **Create `nw-backend/.env.example`** and `nw-frontend/.env.example`** if they don't exist — list all required env vars (without values).

**Files to create**:
- `.github/workflows/backend.yml`
- `.github/workflows/frontend.yml`
- `.github/workflows/security.yml`
- `.github/dependabot.yml`
- `nw-backend/.env.example`
- `nw-frontend/.env.example`

**Acceptance**: PRs trigger both CI workflows. `npm audit` failure blocks the PR. TypeScript errors block the build.

---

## APPENDIX — Quick Reference: What's Already Implemented

### Backend — Implemented ✅
| Module | What's Done |
|---|---|
| Auth | Login, Register (pay-before-profile), OTP request/verify, password reset, token refresh, sessions list/revoke, /me GET+PATCH |
| Campaign | CRUD campaigns, calendar events CRUD |
| Content | CRUD content + templates, approval submit/review workflow |
| Publishing | Channel configs, broadcast lists, publish job schedule/cancel/list |
| Agent/Voter | Agents CRUD, tasks CRUD, voter CRUD, bulk import, surveys |
| Analytics | Overview, content performance, channel analytics, voter stats, agent performance, geo breakdown |
| Billing | Plans list, subscription CRUD, upgrade order/verify, invoices, add-ons, Razorpay webhook (partial) |
| AI | Single `/generate` endpoint with credit check |
| Geo/Opportunity | GeoNode CRUD, opportunity index list + recompute |
| Consent | List, record, withdraw, compliance report |
| Audit | Basic audit routes |
| Admin | Platform stats, candidate list/detail, suspend/reinstate, user list |
| Admin Billing | Separate billing admin routes |
| Notification | List, unread count, mark read, FCM token, preferences |
| Tenancy | Candidate profile, team management, documents |
| Upload | File upload |

### Frontend — Implemented ✅
| Page/Component | Status |
|---|---|
| Login, Register, ForgotPassword, ResetPassword | Full |
| DashboardPage | Functional (real API data) |
| CampaignListPage, CreateCampaignPage, CampaignDetailPage | Partial |
| VotersPage, VoterDetailModal | Partial |
| BillingPage, PlanSelectionPage, BillingHistoryPage | Partial (no Razorpay checkout) |
| BoothIntelligencePage | Full |
| ManagePlanFeaturesPage | Partial |
| UI Components (Button, Card, Badge, Input, Modal, Table, Skeleton, etc.) | Full library ✅ |
| NotificationCenter | Component exists, not wired to API |

### Frontend — Placeholders ("Coming Soon") 🚧
- `/dashboard/content` — Content Studio
- `/dashboard/publishing` — Publishing Dashboard
- `/dashboard/agents` — Agents Management
- `/dashboard/analytics` — Analytics Dashboard
- `/dashboard/settings` — Settings
