// Test data factories — produce plain objects matching the DB schema shape.
// Use overrides to customise specific fields in each test.

let _seq = 0;
const n = () => ++_seq;

export const Factory = {
  candidate(overrides: Record<string, unknown> = {}) {
    const id = n();
    return {
      id:            `cand-${id}`,
      partyId:       null,
      name:          `Test Candidate ${id}`,
      slug:          `test-candidate-${id}`,
      electionType:  'VIDHAN_SABHA',
      constituency:  `Constituency ${id}`,
      state:         'Uttar Pradesh',
      district:      null,
      photoUrl:      null,
      bio:           null,
      manifesto:     null,
      primaryColor:  null,
      secondaryColor: null,
      websiteUrl:    null,
      isLongTerm:    false,
      isActive:      true,
      kycVerified:   false,
      electionDate:  null,
      createdAt:     new Date('2025-01-01T00:00:00Z'),
      updatedAt:     new Date('2025-01-01T00:00:00Z'),
      ...overrides,
    };
  },

  user(overrides: Record<string, unknown> = {}) {
    const id = n();
    return {
      id:               `user-${id}`,
      candidateId:      `cand-1`,
      partyId:          null,
      supabaseUid:      `sb-uid-${id}`,
      email:            `user${id}@test.com`,
      phone:            null,
      fullName:         `User ${id}`,
      role:             'CANDIDATE',
      designation:      null,
      avatarUrl:        null,
      areaAssignment:   null,
      isActive:         true,
      twoFactorEnabled: false,
      lastLoginAt:      null,
      createdAt:        new Date('2025-01-01T00:00:00Z'),
      updatedAt:        new Date('2025-01-01T00:00:00Z'),
      ...overrides,
    };
  },

  content(overrides: Record<string, unknown> = {}) {
    const id = n();
    return {
      id:               `content-${id}`,
      candidateId:      'cand-1',
      campaignId:       null,
      templateId:       null,
      createdByUserId:  'user-1',
      type:             'TEXT',
      status:           'DRAFT',
      title:            `Test Content ${id}`,
      body:             'Test body text',
      mediaUrls:        [],
      thumbnailUrl:     null,
      language:         'hi',
      tags:             [],
      aiGenerated:      false,
      aiModel:          null,
      isWatermarked:    false,
      approvalRequired: false,
      metadata:         null,
      deletedAt:        null,
      createdAt:        new Date('2025-01-01T00:00:00Z'),
      updatedAt:        new Date('2025-01-01T00:00:00Z'),
      ...overrides,
    };
  },

  voter(overrides: Record<string, unknown> = {}) {
    const id = n();
    return {
      id:             `voter-${id}`,
      candidateId:    'cand-1',
      agentId:        null,
      name:           `Voter ${id}`,
      phone:          `+919876543${String(id).padStart(3, '0')}`,
      alternatePhone: null,
      epicId:         null,
      boothNumber:    `B${id}`,
      address:        `${id} Test Street, City`,
      age:            30,
      gender:         'M',
      supportStatus:  'UNKNOWN',
      consentGiven:   false,
      tags:           [],
      notes:          null,
      deletedAt:      null,
      createdAt:      new Date('2025-01-01T00:00:00Z'),
      updatedAt:      new Date('2025-01-01T00:00:00Z'),
      ...overrides,
    };
  },

  agent(overrides: Record<string, unknown> = {}) {
    const id = n();
    return {
      id:           `agent-${id}`,
      candidateId:  'cand-1',
      supervisorId: null,
      userId:       null,
      name:         `Agent ${id}`,
      phone:        `+919876001${String(id).padStart(3, '0')}`,
      email:        null,
      level:        'BOOTH_AGENT',
      zone:         null,
      boothNumbers: [],
      isActive:     true,
      createdAt:    new Date('2025-01-01T00:00:00Z'),
      updatedAt:    new Date('2025-01-01T00:00:00Z'),
      ...overrides,
    };
  },

  paginatedResult<T>(items: T[], total = items.length, page = 1, limit = 20) {
    return {
      items,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasNext:    page < Math.ceil(total / limit),
        hasPrev:    page > 1,
      },
    };
  },
};
