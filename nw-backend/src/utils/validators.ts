import { z } from 'zod';

// ── Shared primitives ──────────────────────────────────────────────────────────

const uuid = z.string().uuid();
const indianPhone = z
  .string()
  .regex(/^\+91[6-9]\d{9}$/, 'Must be a valid Indian mobile (+91XXXXXXXXXX)');
const hexColor = z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Must be a valid hex color');
const slug = z
  .string()
  .min(3)
  .max(60)
  .regex(/^[a-z0-9-]+$/, 'Slug: lowercase letters, numbers, hyphens only');
const isoLang = z.string().length(2).or(z.string().length(3));
const paginationQuery = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

// ── Enums ─────────────────────────────────────────────────────────────────────

export const UserRoleSchema = z.enum([
  'SUPER_ADMIN',
  'PARTY_ADMIN',
  'CANDIDATE',
  'CAMPAIGN_MANAGER',
  'FIELD_AGENT',
  'VIEWER',
]);

export const ElectionTypeSchema = z.enum([
  'GRAM_PANCHAYAT',
  'BLOCK_PANCHAYAT',
  'ZILA_PARISHAD',
  'MUNICIPAL',
  'VIDHAN_SABHA',
  'LOK_SABHA',
  'INSTITUTIONAL',
]);

export const PlanTierSchema = z.enum([
  'PLAN_1',
  'PLAN_2',
  'PLAN_3',
  'PLAN_4',
  'PLAN_5',
  'PROFILE_BUILDER',
  'DORMANT',
]);

export const SubscriptionStatusSchema = z.enum([
  'TRIALING',
  'ACTIVE',
  'PAST_DUE',
  'SUSPENDED',
  'CANCELLED',
]);

export const PublishChannelSchema = z.enum([
  'FACEBOOK',
  'INSTAGRAM',
  'YOUTUBE',
  'WHATSAPP',
  'TELEGRAM',
  'TWITTER',
  'KOO',
  'SHARECHAT',
  'LINKEDIN',
  'SMS',
  'ROBOCALL',
  'EMAIL',
  'GOOGLE_BUSINESS',
  'FIREBASE_PUSH',
  'QR_CAMPAIGN',
]);

export const PublishStatusSchema = z.enum([
  'DRAFT',
  'APPROVED',
  'SCHEDULED',
  'PUBLISHING',
  'PUBLISHED',
  'FAILED',
  'CANCELLED',
]);

export const ContentTypeSchema = z.enum([
  'TEXT',
  'IMAGE',
  'VIDEO',
  'AUDIO',
  'DOCUMENT',
  'CAROUSEL',
  'POLL',
]);

export const ContentStatusSchema = z.enum([
  'DRAFT',
  'PENDING_APPROVAL',
  'APPROVED',
  'REJECTED',
  'ARCHIVED',
]);

export const CampaignStatusSchema = z.enum([
  'PLANNING',
  'ACTIVE',
  'PAUSED',
  'COMPLETED',
  'ARCHIVED',
]);

export const CalendarEventTypeSchema = z.enum([
  'MILESTONE',
  'RALLY',
  'DOOR_TO_DOOR',
  'TASK',
  'SILENT_PERIOD',
  'POLLING_DAY',
]);

export const AgentLevelSchema = z.enum([
  'DISTRICT_INCHARGE',
  'AREA_COORDINATOR',
  'BOOTH_AGENT',
  'VOLUNTEER',
]);

export const VoterSupportSchema = z.enum([
  'CONFIRMED_SUPPORTER',
  'LIKELY_SUPPORTER',
  'SWING',
  'LIKELY_OPPOSITION',
  'OPPOSITION',
  'UNKNOWN',
]);

export const ConsentTypeSchema = z.enum(['DATA_PROCESSING', 'WHATSAPP', 'SMS', 'SURVEY', 'ALL']);

export const ConsentMethodSchema = z.enum([
  'VERBAL',
  'WRITTEN',
  'DIGITAL_CHECKBOX',
  'OTP_VERIFIED',
]);

export const GeoLevelSchema = z.enum([
  'COUNTRY',
  'STATE',
  'DISTRICT',
  'CONSTITUENCY',
  'SECTOR',
  'BOOTH',
  'MICRO_ZONE',
]);

export const OppTierSchema = z.enum(['HOT', 'WARM', 'COLD', 'NEUTRAL']);

export const NotifTypeSchema = z.enum([
  'PUBLISH_SUCCESS',
  'PUBLISH_FAILED',
  'AI_CREDIT_LOW',
  'SUBSCRIPTION_EXPIRING',
  'AGENT_TASK_OVERDUE',
  'BOOTH_TURNOUT_ALERT',
  'IMPORT_COMPLETE',
  'IMPORT_FAILED',
  'SYSTEM',
]);

export const TaskTypeSchema = z.enum([
  'DOOR_TO_DOOR',
  'VOTER_CONTACT',
  'BOOTH_DUTY',
  'MATERIAL_DISTRIBUTION',
  'SURVEY',
  'OTHER',
]);

export const TaskStatusSchema = z.enum([
  'PENDING',
  'IN_PROGRESS',
  'COMPLETED',
  'CANCELLED',
  'OVERDUE',
]);

export const DocumentTypeSchema = z.enum([
  'AFFIDAVIT',
  'NOMINATION',
  'ASSET_DECLARATION',
  'MANIFESTO',
  'OTHER',
]);

export const InvoiceStatusSchema = z.enum(['DRAFT', 'OPEN', 'PAID', 'VOID', 'OVERDUE']);

export const AddonTypeSchema = z.enum([
  'AI_TEXT_PACK',
  'AI_IMAGE_PACK',
  'SMS_PACK',
  'ROBOCALL_PACK',
  'SOCIAL_ACCOUNT',
]);

export const AiModelSchema = z.enum([
  'GROQ_LLAMA',
  'GPT4O_MINI',
  'CLAUDE_HAIKU',
  'CLAUDE_SONNET',
  'STABILITY_AI',
]);

export const AiGenerationTypeSchema = z.enum(['TEXT', 'SPEECH', 'IMAGE', 'TRANSLATION']);

// ── 1. Party ──────────────────────────────────────────────────────────────────

export const CreatePartySchema = z.object({
  name: z.string().min(3).max(200),
  slug,
  logoUrl: z.string().url().max(500).optional(),
  symbol: z.string().max(500).optional(),
  primaryColor: hexColor.optional(),
  secondaryColor: hexColor.optional(),
  websiteUrl: z.string().url().optional(),
});

export const UpdatePartySchema = CreatePartySchema.partial();

// ── 2. Candidate ──────────────────────────────────────────────────────────────

export const CreateCandidateSchema = z.object({
  partyId: uuid.optional(),
  name: z.string().min(2).max(200),
  slug,
  electionType: ElectionTypeSchema,
  constituency: z.string().min(2).max(200),
  state: z.string().min(2).max(100),
  district: z.string().min(2).max(100).optional(),
  photoUrl: z.string().url().optional(),
  bio: z.string().max(2000).optional(),
  manifesto: z.string().max(10000).optional(),
  primaryColor: hexColor.optional(),
  secondaryColor: hexColor.optional(),
  websiteUrl: z.string().url().optional(),
  isLongTerm: z.boolean().default(false),
  electionDate: z.coerce.date().optional(),
});

export const UpdateCandidateSchema = CreateCandidateSchema.partial();

// ── 3. Auth ────────────────────────────────────────────────────────────────────

export const LoginSchema = z.object({
  email: z.string().email().toLowerCase().max(254),
  password: z.string().min(8).max(128),
});

export const OtpRequestSchema = z.object({
  phone: indianPhone,
  purpose: z.enum(['LOGIN', 'REGISTER', 'RESET_PASSWORD', 'VERIFY']),
});

export const OtpVerifySchema = z.object({
  phone: indianPhone,
  otp: z
    .string()
    .length(6)
    .regex(/^\d{6}$/),
  purpose: z.enum(['LOGIN', 'REGISTER', 'RESET_PASSWORD', 'VERIFY']),
});

export const RegisterSchema = z.object({
  email: z.string().email().toLowerCase().max(254),
  fullName: z.string().min(2).max(200),
  phone: indianPhone.optional(),
  planTier: PlanTierSchema,
  electionType: ElectionTypeSchema,
  constituency: z.string().min(2).max(200),
  state: z.string().min(2).max(100),
});

export const VerifyPaymentSchema = z.object({
  razorpayOrderId: z.string().min(1).max(100),
  razorpayPaymentId: z.string().min(1).max(100),
  razorpaySignature: z.string().min(1).max(256),
});

export const RefreshTokenSchema = z.object({
  refreshToken: z.string().min(1),
});

// ── 4. User ────────────────────────────────────────────────────────────────────

export const CreateUserSchema = z.object({
  email: z.string().email().toLowerCase().max(254),
  fullName: z.string().min(2).max(200),
  role: UserRoleSchema,
  phone: indianPhone.optional(),
  avatarUrl: z.string().url().optional(),
  designation: z.string().max(100).optional(),
  areaAssignment: z.string().max(200).optional(),
});

export const UpdateUserSchema = CreateUserSchema.partial().omit({ email: true, role: true });

export const UpdateUserRoleSchema = z.object({
  role: UserRoleSchema,
});

// ── 5. Campaign ────────────────────────────────────────────────────────────────

const CampaignBase = z.object({
  title: z.string().min(3).max(200),
  description: z.string().max(2000).optional(),
  status: CampaignStatusSchema.default('PLANNING'),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
  electionDate: z.coerce.date().optional(),
  budget: z.number().positive().optional(),
  tags: z.array(z.string().max(50)).default([]),
  metadata: z.record(z.unknown()).optional(),
});

export const CreateCampaignSchema = CampaignBase.refine(
  (d) => !d.startDate || !d.endDate || d.startDate <= d.endDate,
  { message: 'startDate must be before endDate', path: ['startDate'] },
);

export const UpdateCampaignSchema = CampaignBase.partial();

export const ListCampaignsSchema = paginationQuery.extend({
  status: CampaignStatusSchema.optional(),
});

// ── 6. CalendarEvent ───────────────────────────────────────────────────────────

const CalendarEventBase = z.object({
  campaignId: uuid.optional(),
  type: CalendarEventTypeSchema,
  title: z.string().min(3).max(200),
  description: z.string().max(2000).optional(),
  date: z.coerce.date(),
  endDate: z.coerce.date().optional(),
  venue: z.string().max(500).optional(),
  geoLat: z.number().min(-90).max(90).optional(),
  geoLng: z.number().min(-180).max(180).optional(),
  crowdEstimate: z.number().int().positive().optional(),
  assignedUserIds: z.array(uuid).default([]),
});

export const CreateCalendarEventSchema = CalendarEventBase.refine(
  (d) => !d.endDate || d.date <= d.endDate,
  { message: 'endDate must be on or after date', path: ['endDate'] },
);

export const UpdateCalendarEventSchema = CalendarEventBase.partial();

// ── 7. Content ────────────────────────────────────────────────────────────────

const ContentBase = z.object({
  campaignId: uuid.optional(),
  templateId: uuid.optional(),
  type: ContentTypeSchema,
  title: z.string().max(300).optional(),
  body: z.string().max(10000).optional(),
  mediaUrls: z.array(z.string().url()).max(10).default([]),
  thumbnailUrl: z.string().url().optional(),
  language: isoLang.default('hi'),
  tags: z.array(z.string().max(50)).default([]),
  approvalRequired: z.boolean().default(false),
  metadata: z.record(z.unknown()).optional(),
});

export const CreateContentSchema = ContentBase.superRefine((d, ctx) => {
  if (d.type === 'TEXT' && !d.body) {
    ctx.addIssue({ code: 'custom', message: 'body is required for TEXT content', path: ['body'] });
  }
  if (['IMAGE', 'VIDEO', 'CAROUSEL'].includes(d.type) && d.mediaUrls.length === 0) {
    ctx.addIssue({
      code: 'custom',
      message: 'mediaUrls must have at least 1 item for this type',
      path: ['mediaUrls'],
    });
  }
});

export const UpdateContentSchema = ContentBase.partial();

export const ListContentsSchema = paginationQuery.extend({
  type: ContentTypeSchema.optional(),
  status: ContentStatusSchema.optional(),
  language: isoLang.optional(),
  campaignId: uuid.optional(),
  aiGenerated: z.coerce.boolean().optional(),
});

// ── 8. ContentTemplate ────────────────────────────────────────────────────────

export const CreateContentTemplateSchema = z.object({
  name: z.string().min(3).max(200),
  type: ContentTypeSchema,
  channel: PublishChannelSchema.optional(),
  body: z.string().max(10000).optional(),
  thumbnailUrl: z.string().url().optional(),
  variables: z.record(z.string()).default({}),
  language: isoLang.default('hi'),
});

export const UpdateContentTemplateSchema = CreateContentTemplateSchema.partial();

// ── 9. ContentApproval ────────────────────────────────────────────────────────

export const ReviewContentSchema = z.object({
  action: z.enum(['APPROVED', 'REJECTED', 'REVISION_REQUESTED']),
  comment: z.string().max(1000).optional(),
});

// ── 10. PublishJob ────────────────────────────────────────────────────────────

export const SchedulePublishSchema = z.object({
  contentId: uuid,
  channels: z.array(PublishChannelSchema).min(1),
  scheduledAt: z.coerce
    .date()
    .refine((d) => d > new Date(), { message: 'scheduledAt must be in the future' }),
  channelOptions: z.record(z.unknown()).optional(),
});

export const ListPublishJobsSchema = paginationQuery.extend({
  channel: PublishChannelSchema.optional(),
  status: PublishStatusSchema.optional(),
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
});

// ── 11. ChannelConfig ─────────────────────────────────────────────────────────

export const ConnectChannelSchema = z.object({
  channel: PublishChannelSchema,
  code: z.string().optional(),
  accessToken: z.string().optional(),
  metadata: z.record(z.unknown()).optional(),
});

// ── 12. BroadcastList ─────────────────────────────────────────────────────────

export const CreateBroadcastListSchema = z.object({
  name: z.string().min(2).max(200),
  description: z.string().max(500).optional(),
  filters: z
    .object({
      boothNumbers: z.array(z.string()).optional(),
      agentIds: z.array(uuid).optional(),
      tags: z.array(z.string()).optional(),
    })
    .default({}),
});

export const UpdateBroadcastListSchema = CreateBroadcastListSchema.partial();

// ── 13. Agent ─────────────────────────────────────────────────────────────────

export const CreateAgentSchema = z.object({
  supervisorId: uuid.optional(),
  userId: uuid.optional(),
  name: z.string().min(2).max(200),
  phone: indianPhone,
  email: z.string().email().optional(),
  level: AgentLevelSchema.default('BOOTH_AGENT'),
  zone: z.string().max(200).optional(),
  boothNumbers: z.array(z.string().max(10)).default([]),
});

export const UpdateAgentSchema = CreateAgentSchema.partial();

export const ListAgentsSchema = paginationQuery.extend({
  level: AgentLevelSchema.optional(),
  supervisorId: uuid.optional(),
  isActive: z.coerce.boolean().optional(),
});

// ── 14. AgentTask ─────────────────────────────────────────────────────────────

export const CreateAgentTaskSchema = z.object({
  agentId: uuid,
  type: TaskTypeSchema,
  title: z.string().min(3).max(200),
  description: z.string().max(2000).optional(),
  boothNumber: z.string().max(10).optional(),
  dueDate: z.coerce.date().optional(),
});

export const UpdateAgentTaskSchema = z.object({
  title: z.string().min(3).max(200).optional(),
  description: z.string().max(2000).optional(),
  status: TaskStatusSchema.optional(),
  completionNote: z.string().max(1000).optional(),
  geoLocation: z.object({ lat: z.number(), lng: z.number() }).optional(),
});

export const ListAgentTasksSchema = paginationQuery.extend({
  agentId: uuid.optional(),
  status: TaskStatusSchema.optional(),
  type: TaskTypeSchema.optional(),
  overdue: z.coerce.boolean().optional(),
});

// ── 15. Voter ─────────────────────────────────────────────────────────────────

const epicIdRegex = /^[A-Z]{2}\/\d{2}\/\d{3}\/\d{6}$/;

export const CreateVoterSchema = z.object({
  agentId: uuid.optional(),
  name: z.string().min(2).max(200),
  phone: indianPhone.optional(),
  alternatePhone: indianPhone.optional(),
  epicId: z.string().max(20).regex(epicIdRegex, 'EPIC ID format: ST/AC/PART/SERIAL').optional(),
  boothNumber: z.string().max(10).optional(),
  address: z.string().max(500).optional(),
  age: z.number().int().min(18).max(120).optional(),
  gender: z.enum(['M', 'F', 'OTHER']).optional(),
  supportStatus: VoterSupportSchema.default('UNKNOWN'),
  tags: z.array(z.string().max(50)).default([]),
  notes: z.string().max(2000).optional(),
});

export const UpdateVoterSchema = CreateVoterSchema.partial();

export const BulkImportVotersSchema = z.object({
  voters: z.array(CreateVoterSchema).min(1).max(500),
});

export const BulkUpdateVotersSchema = z.object({
  ids: z.array(uuid).min(1).max(500),
  update: z
    .object({
      supportStatus: VoterSupportSchema.optional(),
      agentId: uuid.nullable().optional(),
    })
    .refine((u) => u.supportStatus !== undefined || u.agentId !== undefined, {
      message: 'At least one of supportStatus or agentId must be provided',
    }),
});

export const ExportVotersSchema = z.object({
  agentId: uuid.optional(),
  boothNumber: z.string().optional(),
  supportStatus: VoterSupportSchema.optional(),
  search: z.string().max(100).optional(),
});

export const ListVotersSchema = paginationQuery.extend({
  agentId: uuid.optional(),
  boothNumber: z.string().optional(),
  supportStatus: VoterSupportSchema.optional(),
  consentGiven: z.coerce.boolean().optional(),
  search: z.string().max(100).optional(),
});

// Public submission schemas (grievance / volunteer)
export const PublicGrievanceSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  email: z.string().email().optional(),
  message: z.string().min(1).max(5000),
});

export const PublicVolunteerSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  phone: indianPhone.optional(),
  email: z.string().email().optional(),
});

// ── 16. VoterSurveyResponse ───────────────────────────────────────────────────

export const CreateSurveyResponseSchema = z.object({
  voterId: uuid,
  agentId: uuid.optional(),
  answers: z.record(z.unknown()),
  geoLat: z.number().min(-90).max(90).optional(),
  geoLng: z.number().min(-180).max(180).optional(),
  notes: z.string().max(2000).optional(),
});

// ── 17. ConsentRecord ─────────────────────────────────────────────────────────

export const RecordConsentSchema = z.object({
  voterId: uuid,
  agentId: uuid.optional(),
  consentType: ConsentTypeSchema,
  method: ConsentMethodSchema,
  language: isoLang,
  geoLat: z.number().min(-90).max(90).optional(),
  geoLng: z.number().min(-180).max(180).optional(),
});

export const WithdrawConsentSchema = z.object({
  withdrawalReason: z.string().max(500).optional(),
});

// ── 18. GeoNode ───────────────────────────────────────────────────────────────

export const CreateGeoNodeSchema = z.object({
  parentId: uuid.optional(),
  level: GeoLevelSchema,
  name: z.string().min(2).max(200),
  code: z.string().max(20).optional(),
  boothNumber: z.string().max(10).optional(),
  address: z.string().max(500).optional(),
  estimatedVoters: z.number().int().positive().optional(),
  geoPolygon: z.record(z.unknown()).optional(),
  centroidLat: z.number().min(-90).max(90).optional(),
  centroidLng: z.number().min(-180).max(180).optional(),
});

// ── 19. MicroZone ─────────────────────────────────────────────────────────────

export const CreateMicroZoneSchema = z.object({
  parentSectorId: uuid,
  name: z.string().min(2).max(200),
  description: z.string().max(500).optional(),
  estimatedHouseholds: z.number().int().positive().optional(),
  estimatedVoters: z.number().int().positive().optional(),
  geoPolygon: z.record(z.unknown()).optional(),
});

// ── 20. AI Generation ─────────────────────────────────────────────────────────

export const GenerateTextSchema = z.object({
  prompt: z.string().min(10).max(2000),
  language: isoLang.default('hi'),
  contentType: ContentTypeSchema.default('TEXT'),
  campaignId: uuid.optional(),
  saveToLibrary: z.boolean().default(false),
});

export const GenerateImageSchema = z.object({
  prompt: z.string().min(10).max(2000),
  style: z.string().max(100).optional(),
  dimensions: z.enum(['1:1', '4:5', '16:9', '9:16']).default('1:1'),
  saveToLibrary: z.boolean().default(false),
});

export const TranslateSchema = z.object({
  text: z.string().min(1).max(10000),
  targetLanguage: isoLang,
  sourceLanguage: isoLang.optional(),
});

// ── 21. Subscription / Billing ────────────────────────────────────────────────

export const CreateSubscriptionOrderSchema = z.object({
  planTier: PlanTierSchema,
});

export const VerifySubscriptionPaymentSchema = z.object({
  razorpayOrderId: z.string().min(1).max(100),
  razorpayPaymentId: z.string().min(1).max(100),
  razorpaySignature: z.string().min(1).max(256),
  planTier: PlanTierSchema,
});

export const PurchaseAddonSchema = z.object({
  type: AddonTypeSchema,
  quantity: z.number().int().positive().max(10000),
});

// ── 22. Notification ──────────────────────────────────────────────────────────

export const MarkNotificationsReadSchema = z.object({
  ids: z.array(uuid).min(1).max(100),
});

export const UpdateNotificationPreferenceSchema = z.object({
  emailEnabled: z.boolean().optional(),
  emailTypes: z.array(NotifTypeSchema).optional(),
  pushEnabled: z.boolean().optional(),
  pushTypes: z.array(z.string()).optional(),
  whatsappEnabled: z.boolean().optional(),
  whatsappTypes: z.array(z.string()).optional(),
});

export const RegisterFcmTokenSchema = z.object({
  token: z.string().min(1).max(500),
  platform: z.enum(['ANDROID', 'IOS', 'WEB']),
  deviceName: z.string().max(200).optional(),
});

// ── 23. CandidateDocument ─────────────────────────────────────────────────────

export const UploadDocumentSchema = z.object({
  name: z.string().min(2).max(200),
  type: DocumentTypeSchema,
  isPublic: z.boolean().default(false),
});

// ── 24. Analytics ─────────────────────────────────────────────────────────────

export const AnalyticsQuerySchema = z
  .object({
    from: z.coerce.date(),
    to: z.coerce.date(),
    channels: z.array(PublishChannelSchema).optional(),
    campaignId: uuid.optional(),
  })
  .refine((d) => d.from <= d.to, { message: 'from must be before to', path: ['from'] });

// ── 25. Pagination (re-export) ────────────────────────────────────────────────

export const PaginationSchema = paginationQuery;

// ── Type exports ──────────────────────────────────────────────────────────────

export type CreateParty = z.infer<typeof CreatePartySchema>;
export type CreateCandidate = z.infer<typeof CreateCandidateSchema>;
export type CreateCampaign = z.infer<typeof CreateCampaignSchema>;
export type UpdateCampaign = z.infer<typeof UpdateCampaignSchema>;
export type CreateContent = z.infer<typeof CreateContentSchema>;
export type CreateAgent = z.infer<typeof CreateAgentSchema>;
export type CreateAgentTask = z.infer<typeof CreateAgentTaskSchema>;
export type CreateVoter = z.infer<typeof CreateVoterSchema>;
export type CreateSurveyResponse = z.infer<typeof CreateSurveyResponseSchema>;
export type RecordConsent = z.infer<typeof RecordConsentSchema>;
export type SchedulePublish = z.infer<typeof SchedulePublishSchema>;
export type GenerateText = z.infer<typeof GenerateTextSchema>;
export type GenerateImage = z.infer<typeof GenerateImageSchema>;
export type CreateSubscriptionOrder = z.infer<typeof CreateSubscriptionOrderSchema>;
export type AnalyticsQuery = z.infer<typeof AnalyticsQuerySchema>;
export type Login = z.infer<typeof LoginSchema>;
export type Register = z.infer<typeof RegisterSchema>;
export type CreateUser = z.infer<typeof CreateUserSchema>;
