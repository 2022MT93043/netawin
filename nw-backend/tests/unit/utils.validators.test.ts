import {
  LoginSchema,
  RegisterSchema,
  CreateContentSchema,
  CreateVoterSchema,
  BulkImportVotersSchema,
  BulkUpdateVotersSchema,
  ReviewContentSchema,
  ListVotersSchema,
  PaginationSchema,
} from '../../src/utils/validators';

describe('LoginSchema', () => {
  it('accepts valid email and password', () => {
    const result = LoginSchema.safeParse({ email: 'User@Example.COM', password: 'securePass1!' });
    expect(result.success).toBe(true);
    expect(result.data?.email).toBe('user@example.com'); // toLowerCase transform
  });

  it('rejects invalid email', () => {
    expect(LoginSchema.safeParse({ email: 'not-an-email', password: 'pass1234' }).success).toBe(false);
  });

  it('rejects password shorter than 8 chars', () => {
    expect(LoginSchema.safeParse({ email: 'a@b.com', password: 'short' }).success).toBe(false);
  });

  it('rejects missing fields', () => {
    expect(LoginSchema.safeParse({}).success).toBe(false);
    expect(LoginSchema.safeParse({ email: 'a@b.com' }).success).toBe(false);
  });
});

describe('RegisterSchema', () => {
  const valid = {
    email:        'candidate@test.com',
    fullName:     'Ramesh Kumar',
    planTier:     'PLAN_1',
    electionType: 'VIDHAN_SABHA',
    constituency: 'Lucknow West',
    state:        'Uttar Pradesh',
  };

  it('accepts a valid registration payload', () => {
    expect(RegisterSchema.safeParse(valid).success).toBe(true);
  });

  it('rejects unknown plan tier', () => {
    expect(RegisterSchema.safeParse({ ...valid, planTier: 'PREMIUM' }).success).toBe(false);
  });

  it('rejects unknown election type', () => {
    expect(RegisterSchema.safeParse({ ...valid, electionType: 'GENERAL' }).success).toBe(false);
  });

  it('rejects invalid phone format', () => {
    // +91 prefix with 10 digit, starting 6-9 is required
    expect(RegisterSchema.safeParse({ ...valid, phone: '9876543210' }).success).toBe(false);
    expect(RegisterSchema.safeParse({ ...valid, phone: '+919876543210' }).success).toBe(true);
  });
});

describe('CreateContentSchema', () => {
  it('accepts valid TEXT content with body', () => {
    const result = CreateContentSchema.safeParse({ type: 'TEXT', language: 'hi', body: 'Hello' });
    expect(result.success).toBe(true);
  });

  it('rejects TEXT content without body', () => {
    // superRefine: body is required for TEXT
    expect(CreateContentSchema.safeParse({ type: 'TEXT', language: 'hi' }).success).toBe(false);
  });

  it('accepts IMAGE content with at least one mediaUrl', () => {
    const result = CreateContentSchema.safeParse({
      type: 'IMAGE', language: 'hi', mediaUrls: ['https://example.com/img.jpg'],
    });
    expect(result.success).toBe(true);
  });

  it('rejects IMAGE content without mediaUrls', () => {
    expect(CreateContentSchema.safeParse({ type: 'IMAGE', language: 'hi' }).success).toBe(false);
  });

  it('rejects invalid content type', () => {
    expect(CreateContentSchema.safeParse({ type: 'BLOG', language: 'hi', body: 'x' }).success).toBe(false);
  });

  it('rejects body longer than 10000 chars', () => {
    const body = 'a'.repeat(10001);
    expect(CreateContentSchema.safeParse({ type: 'TEXT', language: 'hi', body }).success).toBe(false);
  });

  it('tags defaults to empty array', () => {
    const result = CreateContentSchema.safeParse({ type: 'TEXT', language: 'hi', body: 'Hi' });
    expect(result.data?.tags).toEqual([]);
  });
});

describe('CreateVoterSchema', () => {
  it('accepts minimal voter', () => {
    const result = CreateVoterSchema.safeParse({ name: 'Ram Lal', supportStatus: 'UNKNOWN' });
    expect(result.success).toBe(true);
  });

  it('rejects phone not matching Indian format', () => {
    expect(CreateVoterSchema.safeParse({ name: 'Ram', supportStatus: 'UNKNOWN', phone: '9876543210' }).success).toBe(false);
    expect(CreateVoterSchema.safeParse({ name: 'Ram', supportStatus: 'UNKNOWN', phone: '+919876543210' }).success).toBe(true);
  });

  it('rejects invalid EPIC ID format', () => {
    expect(CreateVoterSchema.safeParse({ name: 'Ram', supportStatus: 'UNKNOWN', epicId: 'INVALID' }).success).toBe(false);
    expect(CreateVoterSchema.safeParse({ name: 'Ram', supportStatus: 'UNKNOWN', epicId: 'UP/15/001/123456' }).success).toBe(true);
  });

  it('rejects age below 18', () => {
    expect(CreateVoterSchema.safeParse({ name: 'Ram', supportStatus: 'UNKNOWN', age: 17 }).success).toBe(false);
  });

  it('defaults tags to empty array', () => {
    const result = CreateVoterSchema.safeParse({ name: 'Ram', supportStatus: 'UNKNOWN' });
    expect(result.data?.tags).toEqual([]);
  });
});

describe('BulkImportVotersSchema', () => {
  const voter = { name: 'Ram', supportStatus: 'UNKNOWN' };

  it('accepts 1–500 voters', () => {
    expect(BulkImportVotersSchema.safeParse({ voters: [voter] }).success).toBe(true);
  });

  it('rejects empty array', () => {
    expect(BulkImportVotersSchema.safeParse({ voters: [] }).success).toBe(false);
  });

  it('rejects more than 500 voters', () => {
    const tooMany = Array(501).fill(voter);
    expect(BulkImportVotersSchema.safeParse({ voters: tooMany }).success).toBe(false);
  });
});

describe('BulkUpdateVotersSchema', () => {
  it('accepts supportStatus update', () => {
    const result = BulkUpdateVotersSchema.safeParse({
      ids:    ['550e8400-e29b-41d4-a716-446655440000'],
      update: { supportStatus: 'CONFIRMED_SUPPORTER' },
    });
    expect(result.success).toBe(true);
  });

  it('rejects when neither supportStatus nor agentId is given', () => {
    expect(BulkUpdateVotersSchema.safeParse({
      ids:    ['550e8400-e29b-41d4-a716-446655440000'],
      update: {},
    }).success).toBe(false);
  });

  it('rejects non-UUID ids', () => {
    expect(BulkUpdateVotersSchema.safeParse({
      ids:    ['not-a-uuid'],
      update: { supportStatus: 'UNKNOWN' },
    }).success).toBe(false);
  });
});

describe('ReviewContentSchema', () => {
  it('accepts APPROVED', () => {
    expect(ReviewContentSchema.safeParse({ action: 'APPROVED' }).success).toBe(true);
  });

  it('accepts REJECTED with comment', () => {
    expect(ReviewContentSchema.safeParse({ action: 'REJECTED', comment: 'Poor quality' }).success).toBe(true);
  });

  it('rejects unknown action', () => {
    expect(ReviewContentSchema.safeParse({ action: 'PENDING' }).success).toBe(false);
  });
});

describe('PaginationSchema', () => {
  it('coerces string numbers from query', () => {
    const result = PaginationSchema.safeParse({ page: '2', limit: '50' });
    expect(result.success).toBe(true);
    expect(result.data).toEqual({ page: 2, limit: 50 });
  });

  it('uses defaults when not provided', () => {
    const result = PaginationSchema.safeParse({});
    expect(result.data).toEqual({ page: 1, limit: 20 });
  });

  it('rejects limit > 100', () => {
    expect(PaginationSchema.safeParse({ limit: '101' }).success).toBe(false);
  });

  it('rejects page < 1', () => {
    expect(PaginationSchema.safeParse({ page: '0' }).success).toBe(false);
  });
});

describe('ListVotersSchema', () => {
  it('coerces boolean filter', () => {
    const result = ListVotersSchema.safeParse({ consentGiven: 'true' });
    expect(result.data?.consentGiven).toBe(true);
  });
});
