import { NotFoundError } from '../../../src/utils/errors';

// ── Prisma mock (hoisted before any imports) ──────────────────────────────────────────────────────────────────
jest.mock('../../../src/config/database', () => ({
  prisma: {
    geoNode: {
      findFirst: jest.fn(),
    },
    recommendationFeedback: {
      findMany: jest.fn(),
      upsert: jest.fn(),
    },
  },
}));

import { GeoOpportunityService } from '../../../src/modules/geo-opportunity/geo-opportunity.service';
import { prisma } from '../../../src/config/database';

const db = prisma as unknown as {
  geoNode: { findFirst: jest.Mock };
  recommendationFeedback: { findMany: jest.Mock; upsert: jest.Mock };
};

const CANDIDATE_ID = 'cand-1';
const GEO_NODE_ID = 'node-1';

beforeEach(() => jest.clearAllMocks());

describe('GeoOpportunityService.recommendation feedback', () => {
  it('saves feedback for a valid recommendation node', async () => {
    db.geoNode.findFirst.mockResolvedValue({ id: GEO_NODE_ID, candidateId: CANDIDATE_ID });
    db.recommendationFeedback.upsert.mockResolvedValue({
      id: 'fb-1',
      candidateId: CANDIDATE_ID,
      geoNodeId: GEO_NODE_ID,
      status: 'done',
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const result = await GeoOpportunityService.saveRecommendationFeedback(
      CANDIDATE_ID,
      GEO_NODE_ID,
      'done',
    );

    expect(result).toMatchObject({ candidateId: CANDIDATE_ID, geoNodeId: GEO_NODE_ID, status: 'done' });
    expect(db.recommendationFeedback.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { candidateId_geoNodeId: { candidateId: CANDIDATE_ID, geoNodeId: GEO_NODE_ID } },
        create: { candidateId: CANDIDATE_ID, geoNodeId: GEO_NODE_ID, status: 'done' },
        update: { status: 'done' },
      }),
    );
  });

  it('throws NotFoundError when the geo node does not exist for saveRecommendationFeedback', async () => {
    db.geoNode.findFirst.mockResolvedValue(null);

    await expect(
      GeoOpportunityService.saveRecommendationFeedback(CANDIDATE_ID, GEO_NODE_ID, 'snoozed'),
    ).rejects.toBeInstanceOf(NotFoundError);
  });

  it('lists feedbacks for a valid recommendation node', async () => {
    const feedbacks = [
      { id: 'fb-1', candidateId: CANDIDATE_ID, geoNodeId: GEO_NODE_ID, status: 'done', createdAt: new Date(), updatedAt: new Date() },
    ];
    db.geoNode.findFirst.mockResolvedValue({ id: GEO_NODE_ID, candidateId: CANDIDATE_ID });
    db.recommendationFeedback.findMany.mockResolvedValue(feedbacks);

    const result = await GeoOpportunityService.listRecommendationFeedbacks(CANDIDATE_ID, GEO_NODE_ID);

    expect(result).toBe(feedbacks);
    expect(db.recommendationFeedback.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { candidateId: CANDIDATE_ID, geoNodeId: GEO_NODE_ID }, orderBy: { createdAt: 'desc' } }),
    );
  });

  it('throws NotFoundError when the geo node does not exist for listRecommendationFeedbacks', async () => {
    db.geoNode.findFirst.mockResolvedValue(null);

    await expect(
      GeoOpportunityService.listRecommendationFeedbacks(CANDIDATE_ID, GEO_NODE_ID),
    ).rejects.toBeInstanceOf(NotFoundError);
  });
});
