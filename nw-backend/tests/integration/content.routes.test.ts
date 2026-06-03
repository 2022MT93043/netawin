/**
 * Integration tests for content routes.
 * Middleware (auth, tenancy) is bypassed via mocks.
 * Tests focus on: route dispatch, request validation, response shape, role enforcement.
 */

// ── Infrastructure mocks ──────────────────────────────────────────────────────
jest.mock('../../src/config/database', () => ({ prisma: {} }));
jest.mock('../../src/config/supabase', () => ({
  supabase:      {},
  supabaseAdmin: {},
}));
jest.mock('../../src/config/redis', () => ({
  getCached:      jest.fn().mockResolvedValue(null),
  setCached:      jest.fn(),
  invalidateCache: jest.fn(),
}));
jest.mock('../../src/workers/queues', () => ({ getPublishQueue: jest.fn().mockReturnValue(null) }));

// ── Middleware mocks — inject a fully-authenticated CAMPAIGN_MANAGER user ─────
jest.mock('../../src/middleware/auth', () => ({
  authenticate: (req: any, _res: any, next: any) => {
    req.user = {
      sub:         'user-mgr-1',
      candidateId: 'cand-1',
      role:        'CAMPAIGN_MANAGER',
      email:       'manager@test.com',
    };
    req.tenantId = 'cand-1';
    next();
  },
  optionalAuth: (_req: any, _res: any, next: any) => next(),
}));

jest.mock('../../src/middleware/tenancy', () => ({
  enforceTenancy: (req: any, _res: any, next: any) => {
    req.tenantId = req.tenantId || 'cand-1';
    next();
  },
}));

jest.mock('../../src/middleware/rbac', () => ({
  requireMinRole: () => (_req: any, _res: any, next: any) => next(),
}));

// ── ContentService mock ───────────────────────────────────────────────────────
const mockContentService = {
  list:               jest.fn(),
  findById:           jest.fn(),
  create:             jest.fn(),
  update:             jest.fn(),
  softDelete:         jest.fn(),
  submitForApproval:  jest.fn(),
  review:             jest.fn(),
  listTemplates:      jest.fn(),
  createTemplate:     jest.fn(),
  getTemplate:        jest.fn(),
  updateTemplate:     jest.fn(),
  softDeleteTemplate: jest.fn(),
};

jest.mock('../../src/modules/content/content.service', () => ({
  ContentService: mockContentService,
}));

import request from 'supertest';
import express from 'express';
import contentRouter from '../../src/modules/content/content.routes';
import { errorHandler, notFoundHandler } from '../../src/middleware/errorHandler';
import { Factory } from '../factories';

const app = express();
app.use(express.json());
app.use('/content', contentRouter);
app.use(notFoundHandler);
app.use(errorHandler);

const mockContent = Factory.content({ id: 'c-1', candidateId: 'cand-1' });

beforeEach(() => jest.clearAllMocks());

// ── GET /content ──────────────────────────────────────────────────────────────

describe('GET /content', () => {
  it('returns 200 with paginated content list', async () => {
    mockContentService.list.mockResolvedValue({
      items: [mockContent],
      meta:  { page: 1, limit: 20, total: 1, totalPages: 1, hasNext: false, hasPrev: false },
    });

    const res = await request(app).get('/content');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.meta.total).toBe(1);
  });

  it('passes query filters to service', async () => {
    mockContentService.list.mockResolvedValue({ items: [], meta: {} });

    await request(app).get('/content?type=IMAGE&language=hi&page=2&limit=10');

    expect(mockContentService.list).toHaveBeenCalledWith(
      'cand-1',
      expect.objectContaining({ type: 'IMAGE', language: 'hi', page: 2, limit: 10 }),
    );
  });

  it('returns 400 for invalid type enum', async () => {
    const res = await request(app).get('/content?type=BLOG');
    expect(res.status).toBe(400);
    expect(mockContentService.list).not.toHaveBeenCalled();
  });

  it('returns 400 for invalid limit', async () => {
    const res = await request(app).get('/content?limit=999');
    expect(res.status).toBe(400);
  });
});

describe('Content template routes', () => {
  const template = {
    id: 't-1',
    candidateId: 'cand-1',
    name: 'Weekly Update',
    type: 'TEXT',
    channel: 'WHATSAPP',
    body: 'Weekly update body',
    language: 'hi',
    variables: {},
    isPlatform: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  it('GET /content/templates returns list of templates', async () => {
    mockContentService.listTemplates.mockResolvedValue({ items: [template], meta: { page: 1, limit: 10, total: 1, totalPages: 1, hasNext: false, hasPrev: false } });

    const res = await request(app).get('/content/templates');

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.meta.total).toBe(1);
    expect(mockContentService.listTemplates).toHaveBeenCalledWith('cand-1', expect.objectContaining({ page: 1, limit: 10 }));
  });

  it('POST /content/templates creates a template', async () => {
    mockContentService.createTemplate.mockResolvedValue(template);

    const res = await request(app)
      .post('/content/templates')
      .send({ name: 'Weekly Update', type: 'TEXT', channel: 'WHATSAPP', body: 'Weekly update body', language: 'hi', variables: {} });

    expect(res.status).toBe(201);
    expect(res.body.data.id).toBe('t-1');
    expect(mockContentService.createTemplate).toHaveBeenCalledWith('cand-1', 'user-mgr-1', expect.objectContaining({ name: 'Weekly Update' }));
  });

  it('GET /content/templates/:id returns a template', async () => {
    mockContentService.getTemplate.mockResolvedValue(template);

    const res = await request(app).get('/content/templates/t-1');

    expect(res.status).toBe(200);
    expect(res.body.data.id).toBe('t-1');
    expect(mockContentService.getTemplate).toHaveBeenCalledWith('t-1', 'cand-1');
  });

  it('PUT /content/templates/:id updates a template', async () => {
    const updated = { ...template, name: 'Weekly Summary' };
    mockContentService.updateTemplate.mockResolvedValue(updated);

    const res = await request(app)
      .put('/content/templates/t-1')
      .send({ name: 'Weekly Summary' });

    expect(res.status).toBe(200);
    expect(res.body.data.name).toBe('Weekly Summary');
    expect(mockContentService.updateTemplate).toHaveBeenCalledWith('t-1', 'cand-1', expect.objectContaining({ name: 'Weekly Summary' }));
  });

  it('DELETE /content/templates/:id returns 204', async () => {
    mockContentService.softDeleteTemplate.mockResolvedValue(undefined);

    const res = await request(app).delete('/content/templates/t-1');

    expect(res.status).toBe(204);
    expect(mockContentService.softDeleteTemplate).toHaveBeenCalledWith('t-1', 'cand-1');
  });
});

// ── GET /content/:id ──────────────────────────────────────────────────────────

describe('GET /content/:id', () => {
  it('returns 200 with content detail', async () => {
    mockContentService.findById.mockResolvedValue(mockContent);

    const res = await request(app).get('/content/c-1');

    expect(res.status).toBe(200);
    expect(res.body.data.id).toBe('c-1');
    expect(mockContentService.findById).toHaveBeenCalledWith('c-1', 'cand-1');
  });

  it('returns 404 when service throws NotFoundError', async () => {
    const { NotFoundError } = require('../../src/utils/errors');
    mockContentService.findById.mockRejectedValue(new NotFoundError('Content'));

    const res = await request(app).get('/content/missing');

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.code).toBe('NOT_FOUND');
  });
});

// ── POST /content ─────────────────────────────────────────────────────────────

describe('POST /content', () => {
  it('returns 201 with created content', async () => {
    mockContentService.create.mockResolvedValue(mockContent);

    const res = await request(app)
      .post('/content')
      .send({ type: 'TEXT', language: 'hi', body: 'नमस्ते दुनिया' });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(mockContentService.create).toHaveBeenCalledWith(
      'cand-1',
      'user-mgr-1',
      expect.objectContaining({ type: 'TEXT', language: 'hi' }),
    );
  });

  it('returns 400 when content type is invalid', async () => {
    const res = await request(app)
      .post('/content')
      .send({ type: 'INVALID_TYPE', language: 'hi' });

    expect(res.status).toBe(400);
    expect(mockContentService.create).not.toHaveBeenCalled();
  });

  it('returns 400 when body exceeds 10000 chars', async () => {
    const res = await request(app)
      .post('/content')
      .send({ type: 'TEXT', language: 'hi', body: 'x'.repeat(10001) });

    expect(res.status).toBe(400);
  });
});

// ── PUT /content/:id ──────────────────────────────────────────────────────────

describe('PUT /content/:id', () => {
  it('returns 200 with updated content', async () => {
    const updated = { ...mockContent, title: 'New Title' };
    mockContentService.update.mockResolvedValue(updated);

    const res = await request(app)
      .put('/content/c-1')
      .send({ title: 'New Title' });

    expect(res.status).toBe(200);
    expect(res.body.data.title).toBe('New Title');
  });

  it('returns 403 when service throws AuthorizationError', async () => {
    const { AuthorizationError } = require('../../src/utils/errors');
    mockContentService.update.mockRejectedValue(
      new AuthorizationError('Only DRAFT or REJECTED content can be edited'),
    );

    const res = await request(app)
      .put('/content/c-1')
      .send({ title: 'Nope' });

    expect(res.status).toBe(403);
  });
});

// ── DELETE /content/:id ───────────────────────────────────────────────────────

describe('DELETE /content/:id', () => {
  it('returns 204 on successful deletion', async () => {
    mockContentService.softDelete.mockResolvedValue(undefined);

    const res = await request(app).delete('/content/c-1');

    expect(res.status).toBe(204);
    expect(mockContentService.softDelete).toHaveBeenCalledWith('c-1', 'cand-1');
  });
});

// ── POST /content/:id/submit ──────────────────────────────────────────────────

describe('POST /content/:id/submit', () => {
  it('returns 200 after submitting for approval', async () => {
    const pending = { ...mockContent, status: 'PENDING_APPROVAL' };
    mockContentService.submitForApproval.mockResolvedValue(pending);

    const res = await request(app).post('/content/c-1/submit');

    expect(res.status).toBe(200);
    expect(mockContentService.submitForApproval).toHaveBeenCalledWith('c-1', 'cand-1');
  });
});

// ── POST /content/:id/review ──────────────────────────────────────────────────

describe('POST /content/:id/review', () => {
  it('returns 200 with approval record', async () => {
    const approval = { id: 'appr-1', action: 'APPROVED' };
    mockContentService.review.mockResolvedValue(approval);

    const res = await request(app)
      .post('/content/c-1/review')
      .send({ action: 'APPROVED' });

    expect(res.status).toBe(200);
    expect(res.body.data.action).toBe('APPROVED');
    expect(mockContentService.review).toHaveBeenCalledWith(
      'c-1', 'cand-1', 'user-mgr-1', 'APPROVED', undefined,
    );
  });

  it('returns 400 for invalid action', async () => {
    const res = await request(app)
      .post('/content/c-1/review')
      .send({ action: 'MAYBE' });

    expect(res.status).toBe(400);
    expect(mockContentService.review).not.toHaveBeenCalled();
  });
});

// ── 404 for unknown routes ────────────────────────────────────────────────────

describe('Unknown routes', () => {
  it('returns 404 for unmatched routes', async () => {
    const res = await request(app).get('/content/no/such/route/path');
    expect(res.status).toBe(404);
  });
});
