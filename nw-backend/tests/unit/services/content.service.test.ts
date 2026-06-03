import { Factory } from '../../factories';
import { NotFoundError, AuthorizationError } from '../../../src/utils/errors';

// ── Prisma mock (hoisted before any imports) ──────────────────────────────────
jest.mock('../../../src/config/database', () => ({
  prisma: {
    content: {
      findFirst:  jest.fn(),
      findMany:   jest.fn(),
      count:      jest.fn(),
      create:     jest.fn(),
      update:     jest.fn(),
    },
    contentApproval: {
      create: jest.fn(),
    },
    contentTemplate: {
      findMany:  jest.fn(),
      findFirst: jest.fn(),
      count:     jest.fn(),
      create:    jest.fn(),
      update:    jest.fn(),
      delete:    jest.fn(),
    },
    $transaction: jest.fn((ops: Promise<unknown>[]) => Promise.all(ops)),
  },
}));

import { ContentService } from '../../../src/modules/content/content.service';
import { prisma } from '../../../src/config/database';

// Typed shorthand helpers
const db = prisma as unknown as {
  content:         { findFirst: jest.Mock; findMany: jest.Mock; count: jest.Mock; create: jest.Mock; update: jest.Mock };
  contentApproval: { create: jest.Mock };
  contentTemplate: { findMany: jest.Mock; findFirst: jest.Mock; count: jest.Mock; create: jest.Mock; update: jest.Mock; delete: jest.Mock };
  $transaction:    jest.Mock;
};

const CANDIDATE_ID = 'cand-1';
const USER_ID      = 'user-1';

beforeEach(() => jest.clearAllMocks());

// ── list ──────────────────────────────────────────────────────────────────────

describe('ContentService.list', () => {
  it('returns paginated items', async () => {
    const items = [Factory.content(), Factory.content()];
    db.content.count.mockResolvedValue(2);
    db.content.findMany.mockResolvedValue(items);

    const result = await ContentService.list(CANDIDATE_ID, { page: 1, limit: 20 });

    expect(result.items).toHaveLength(2);
    expect(result.meta.total).toBe(2);
    expect(db.content.count).toHaveBeenCalledWith(expect.objectContaining({ where: expect.objectContaining({ candidateId: CANDIDATE_ID }) }));
  });

  it('applies type filter to where clause', async () => {
    db.content.count.mockResolvedValue(0);
    db.content.findMany.mockResolvedValue([]);

    await ContentService.list(CANDIDATE_ID, { page: 1, limit: 20, type: 'IMAGE' });

    expect(db.content.count).toHaveBeenCalledWith(
      expect.objectContaining({ where: expect.objectContaining({ type: 'IMAGE' }) }),
    );
  });

  it('applies language filter', async () => {
    db.content.count.mockResolvedValue(0);
    db.content.findMany.mockResolvedValue([]);

    await ContentService.list(CANDIDATE_ID, { page: 1, limit: 20, language: 'hi' });

    expect(db.content.count).toHaveBeenCalledWith(
      expect.objectContaining({ where: expect.objectContaining({ language: 'hi' }) }),
    );
  });
});

// ── findById ──────────────────────────────────────────────────────────────────

describe('ContentService.findById', () => {
  it('returns content when found', async () => {
    const content = Factory.content({ id: 'c-1' });
    db.content.findFirst.mockResolvedValue(content);

    const result = await ContentService.findById('c-1', CANDIDATE_ID);

    expect(result.id).toBe('c-1');
    expect(db.content.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({ where: expect.objectContaining({ id: 'c-1', candidateId: CANDIDATE_ID }) }),
    );
  });

  it('throws NotFoundError when content does not exist', async () => {
    db.content.findFirst.mockResolvedValue(null);

    await expect(ContentService.findById('missing', CANDIDATE_ID)).rejects.toBeInstanceOf(NotFoundError);
  });
});

// ── create ────────────────────────────────────────────────────────────────────

describe('ContentService.create', () => {
  it('creates content with correct fields', async () => {
    const created = Factory.content({ type: 'TEXT', body: 'Hello world' });
    db.content.create.mockResolvedValue(created);

    const result = await ContentService.create(CANDIDATE_ID, USER_ID, {
      type:             'TEXT',
      language:         'hi',
      body:             'Hello world',
      mediaUrls:        [],
      tags:             [],
      approvalRequired: false,
    });

    expect(db.content.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          candidateId:     CANDIDATE_ID,
          createdByUserId: USER_ID,
        }),
      }),
    );
    expect(result).toMatchObject({ candidateId: CANDIDATE_ID });
  });
});

// ── update ────────────────────────────────────────────────────────────────────

describe('ContentService.update', () => {
  it('updates DRAFT content successfully', async () => {
    const draft = Factory.content({ status: 'DRAFT' });
    db.content.findFirst.mockResolvedValue(draft);
    db.content.update.mockResolvedValue({ ...draft, title: 'Updated' });

    const result = await ContentService.update(draft.id, CANDIDATE_ID, USER_ID, { title: 'Updated' });

    expect(result.title).toBe('Updated');
  });

  it('resets REJECTED content back to DRAFT on update', async () => {
    const rejected = Factory.content({ status: 'REJECTED' });
    db.content.findFirst.mockResolvedValue(rejected);
    db.content.update.mockResolvedValue({ ...rejected, status: 'DRAFT' });

    await ContentService.update(rejected.id, CANDIDATE_ID, USER_ID, { body: 'Fixed' });

    expect(db.content.update).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ status: 'DRAFT' }) }),
    );
  });

  it('throws AuthorizationError for PENDING_APPROVAL content', async () => {
    db.content.findFirst.mockResolvedValue(Factory.content({ status: 'PENDING_APPROVAL' }));

    await expect(
      ContentService.update('c-1', CANDIDATE_ID, USER_ID, { title: 'Nope' }),
    ).rejects.toBeInstanceOf(AuthorizationError);
  });

  it('throws AuthorizationError for APPROVED content', async () => {
    db.content.findFirst.mockResolvedValue(Factory.content({ status: 'APPROVED' }));

    await expect(
      ContentService.update('c-1', CANDIDATE_ID, USER_ID, { title: 'Nope' }),
    ).rejects.toBeInstanceOf(AuthorizationError);
  });

  it('throws NotFoundError when content does not exist', async () => {
    db.content.findFirst.mockResolvedValue(null);

    await expect(
      ContentService.update('missing', CANDIDATE_ID, USER_ID, {}),
    ).rejects.toBeInstanceOf(NotFoundError);
  });
});

// ── softDelete ────────────────────────────────────────────────────────────────

describe('ContentService.softDelete', () => {
  it('soft-deletes DRAFT content', async () => {
    db.content.findFirst.mockResolvedValue(Factory.content({ status: 'DRAFT' }));
    db.content.update.mockResolvedValue({});

    await ContentService.softDelete('c-1', CANDIDATE_ID);

    expect(db.content.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ deletedAt: expect.any(Date), status: 'ARCHIVED' }),
      }),
    );
  });

  it('throws AuthorizationError for APPROVED content', async () => {
    db.content.findFirst.mockResolvedValue(Factory.content({ status: 'APPROVED' }));

    await expect(ContentService.softDelete('c-1', CANDIDATE_ID)).rejects.toBeInstanceOf(AuthorizationError);
  });

  it('throws NotFoundError when content does not exist', async () => {
    db.content.findFirst.mockResolvedValue(null);

    await expect(ContentService.softDelete('missing', CANDIDATE_ID)).rejects.toBeInstanceOf(NotFoundError);
  });
});

// ── submitForApproval ─────────────────────────────────────────────────────────

describe('ContentService.submitForApproval', () => {
  it('transitions DRAFT to PENDING_APPROVAL', async () => {
    db.content.findFirst.mockResolvedValue(Factory.content({ status: 'DRAFT' }));
    db.content.update.mockResolvedValue({});

    await ContentService.submitForApproval('c-1', CANDIDATE_ID);

    expect(db.content.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ status: 'PENDING_APPROVAL', approvalRequired: true }),
      }),
    );
  });

  it('throws AuthorizationError if content is not DRAFT', async () => {
    db.content.findFirst.mockResolvedValue(Factory.content({ status: 'PENDING_APPROVAL' }));

    await expect(ContentService.submitForApproval('c-1', CANDIDATE_ID)).rejects.toBeInstanceOf(AuthorizationError);
  });
});
// ── ContentTemplate APIs ─────────────────────────────────────────────────────
describe('ContentService.contentTemplate', () => {
  it('lists paginated templates for candidate', async () => {
    const templates = [
      { id: 't-1', candidateId: CANDIDATE_ID, name: 'Weekly Update', type: 'TEXT', channel: 'WHATSAPP', body: 'Hello', language: 'hi', variables: {}, isPlatform: false, createdAt: new Date(), updatedAt: new Date() },
    ];
    db.contentTemplate.count.mockResolvedValue(1);
    db.contentTemplate.findMany.mockResolvedValue(templates);

    const result = await ContentService.listTemplates(CANDIDATE_ID, { page: 1, limit: 20 });

    expect(result.items).toEqual(templates);
    expect(result.meta.total).toBe(1);
    expect(db.contentTemplate.count).toHaveBeenCalledWith(expect.objectContaining({ where: expect.objectContaining({ candidateId: CANDIDATE_ID }) }));
  });

  it('creates a new template for candidate', async () => {
    const payload = { name: 'Update', type: 'TEXT', channel: 'WHATSAPP', body: 'Hello', language: 'hi', variables: { name: 'Name' } };
    db.contentTemplate.create.mockResolvedValue({ id: 't-2', candidateId: CANDIDATE_ID, ...payload, isPlatform: false, createdAt: new Date(), updatedAt: new Date() });

    const result = await ContentService.createTemplate(CANDIDATE_ID, USER_ID, payload);

    expect(result.id).toBe('t-2');
    expect(db.contentTemplate.create).toHaveBeenCalledWith(expect.objectContaining({ data: expect.objectContaining({ candidateId: CANDIDATE_ID, name: 'Update', type: 'TEXT' }) }));
  });

  it('gets a single candidate template', async () => {
    const template = { id: 't-3', candidateId: CANDIDATE_ID, name: 'Alert', type: 'TEXT', channel: 'SMS', body: 'Test', language: 'hi', variables: {}, isPlatform: false, createdAt: new Date(), updatedAt: new Date() };
    db.contentTemplate.findFirst.mockResolvedValue(template);

    const result = await ContentService.getTemplate('t-3', CANDIDATE_ID);

    expect(result).toBe(template);
    expect(db.contentTemplate.findFirst).toHaveBeenCalledWith(expect.objectContaining({ where: expect.objectContaining({ id: 't-3', candidateId: CANDIDATE_ID }) }));
  });

  it('updates an existing candidate template', async () => {
    const current = { id: 't-4', candidateId: CANDIDATE_ID, name: 'Old', type: 'TEXT', channel: 'SMS', body: 'Old body', language: 'hi', variables: {}, isPlatform: false, createdAt: new Date(), updatedAt: new Date() };
    db.contentTemplate.findFirst.mockResolvedValue(current);
    db.contentTemplate.update.mockResolvedValue({ ...current, name: 'New' });

    const result = await ContentService.updateTemplate('t-4', CANDIDATE_ID, { name: 'New' });

    expect(result.name).toBe('New');
    expect(db.contentTemplate.update).toHaveBeenCalledWith(expect.objectContaining({ data: expect.objectContaining({ name: 'New' }) }));
  });

  it('soft deletes a candidate template by clearing candidateId', async () => {
    const current = { id: 't-5', candidateId: CANDIDATE_ID, name: 'Delete Me', type: 'TEXT', channel: 'SMS', body: 'Delete', language: 'hi', variables: {}, isPlatform: false, createdAt: new Date(), updatedAt: new Date() };
    db.contentTemplate.findFirst.mockResolvedValue(current);
    db.contentTemplate.update.mockResolvedValue({ ...current, candidateId: null });

    await ContentService.softDeleteTemplate('t-5', CANDIDATE_ID);

    expect(db.contentTemplate.update).toHaveBeenCalledWith(expect.objectContaining({ data: { candidateId: null } }));
  });

  it('throws NotFoundError when candidate template does not exist', async () => {
    db.contentTemplate.findFirst.mockResolvedValue(null);

    await expect(ContentService.getTemplate('missing', CANDIDATE_ID)).rejects.toBeInstanceOf(NotFoundError);
  });
});
// ── review ────────────────────────────────────────────────────────────────────

describe('ContentService.review', () => {
  const reviewer = 'reviewer-user-1';

  it('approves content and creates approval record', async () => {
    const content = Factory.content({ status: 'PENDING_APPROVAL' });
    db.content.findFirst.mockResolvedValue(content);

    const approval = { id: 'appr-1', action: 'APPROVED', candidateId: CANDIDATE_ID, contentId: content.id, reviewerId: reviewer, comment: null, reviewedAt: new Date() };
    db.contentApproval.create.mockResolvedValue(approval);
    db.content.update.mockResolvedValue({});

    const result = await ContentService.review(content.id, CANDIDATE_ID, reviewer, 'APPROVED');

    expect(result.action).toBe('APPROVED');
    expect(db.content.update).toHaveBeenCalledWith(
      expect.objectContaining({ data: { status: 'APPROVED' } }),
    );
  });

  it('rejects content', async () => {
    const content = Factory.content({ status: 'PENDING_APPROVAL' });
    db.content.findFirst.mockResolvedValue(content);
    const approval = { id: 'appr-2', action: 'REJECTED', candidateId: CANDIDATE_ID, contentId: content.id, reviewerId: reviewer, comment: 'Poor', reviewedAt: new Date() };
    db.contentApproval.create.mockResolvedValue(approval);
    db.content.update.mockResolvedValue({});

    await ContentService.review(content.id, CANDIDATE_ID, reviewer, 'REJECTED', 'Poor quality');

    expect(db.content.update).toHaveBeenCalledWith(
      expect.objectContaining({ data: { status: 'REJECTED' } }),
    );
  });

  it('throws AuthorizationError when content is not PENDING_APPROVAL', async () => {
    db.content.findFirst.mockResolvedValue(Factory.content({ status: 'DRAFT' }));

    await expect(
      ContentService.review('c-1', CANDIDATE_ID, reviewer, 'APPROVED'),
    ).rejects.toBeInstanceOf(AuthorizationError);
  });

  it('throws NotFoundError when content does not exist', async () => {
    db.content.findFirst.mockResolvedValue(null);

    await expect(
      ContentService.review('missing', CANDIDATE_ID, reviewer, 'APPROVED'),
    ).rejects.toBeInstanceOf(NotFoundError);
  });
});
