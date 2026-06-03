import { Factory } from '../../factories';
import { NotFoundError, ConflictError } from '../../../src/utils/errors';

// ── Prisma mock ───────────────────────────────────────────────────────────────
jest.mock('../../../src/config/database', () => ({
  prisma: {
    agent: {
      findFirst:  jest.fn(),
      findMany:   jest.fn(),
      count:      jest.fn(),
      create:     jest.fn(),
      update:     jest.fn(),
    },
    agentTask: {
      findFirst: jest.fn(),
      findMany:  jest.fn(),
      count:     jest.fn(),
      create:    jest.fn(),
      update:    jest.fn(),
    },
    voter: {
      findFirst:  jest.fn(),
      findMany:   jest.fn(),
      count:      jest.fn(),
      create:     jest.fn(),
      update:     jest.fn(),
      updateMany: jest.fn(),
    },
    voterSurveyResponse: {
      findMany: jest.fn(),
      count:    jest.fn(),
      create:   jest.fn(),
    },
  },
}));

import { AgentVoterService } from '../../../src/modules/agent-voter/agent-voter.service';
import { prisma } from '../../../src/config/database';

const db = prisma as unknown as {
  agent:  { findFirst: jest.Mock; findMany: jest.Mock; count: jest.Mock; create: jest.Mock; update: jest.Mock };
  voter:  { findFirst: jest.Mock; findMany: jest.Mock; count: jest.Mock; create: jest.Mock; update: jest.Mock; updateMany: jest.Mock };
  agentTask: { findFirst: jest.Mock; findMany: jest.Mock; count: jest.Mock; create: jest.Mock; update: jest.Mock };
};

const CANDIDATE_ID = 'cand-1';

beforeEach(() => jest.clearAllMocks());

// ── listVoters ────────────────────────────────────────────────────────────────

describe('AgentVoterService.listVoters', () => {
  it('returns paginated voter list', async () => {
    const voters = [Factory.voter(), Factory.voter()];
    db.voter.count.mockResolvedValue(2);
    db.voter.findMany.mockResolvedValue(voters);

    const result = await AgentVoterService.listVoters(CANDIDATE_ID, { page: 1, limit: 20 });

    expect(result.items).toHaveLength(2);
    expect(result.meta.total).toBe(2);
    expect(db.voter.count).toHaveBeenCalledWith(
      expect.objectContaining({ where: expect.objectContaining({ candidateId: CANDIDATE_ID, deletedAt: null }) }),
    );
  });

  it('applies search filter using OR across name/phone/epicId/address', async () => {
    db.voter.count.mockResolvedValue(0);
    db.voter.findMany.mockResolvedValue([]);

    await AgentVoterService.listVoters(CANDIDATE_ID, { page: 1, limit: 20, search: 'Ram' });

    const [{ where }] = db.voter.count.mock.calls[0]!;
    expect(where).toHaveProperty('OR');
    expect(where.OR).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ name: expect.objectContaining({ contains: 'Ram' }) }),
      ]),
    );
  });

  it('applies boothNumber filter', async () => {
    db.voter.count.mockResolvedValue(0);
    db.voter.findMany.mockResolvedValue([]);

    await AgentVoterService.listVoters(CANDIDATE_ID, { page: 1, limit: 20, boothNumber: 'B5' });

    expect(db.voter.count).toHaveBeenCalledWith(
      expect.objectContaining({ where: expect.objectContaining({ boothNumber: 'B5' }) }),
    );
  });
});

// ── createVoter ───────────────────────────────────────────────────────────────

describe('AgentVoterService.createVoter', () => {
  it('creates a voter successfully', async () => {
    const voter = Factory.voter({ name: 'New Voter', supportStatus: 'UNKNOWN', tags: [] });
    db.voter.create.mockResolvedValue(voter);

    const result = await AgentVoterService.createVoter(CANDIDATE_ID, {
      name:          'New Voter',
      supportStatus: 'UNKNOWN',
      tags:          [],
    });

    expect(db.voter.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ candidateId: CANDIDATE_ID, name: 'New Voter' }),
      }),
    );
    expect(result.name).toBe('New Voter');
  });

  it('throws ConflictError when voter with same EPIC ID exists', async () => {
    db.voter.findFirst.mockResolvedValue(Factory.voter({ epicId: 'UP/15/001/123456' }));

    await expect(
      AgentVoterService.createVoter(CANDIDATE_ID, {
        name:          'Duplicate',
        supportStatus: 'UNKNOWN',
        tags:          [],
        epicId:        'UP/15/001/123456',
      }),
    ).rejects.toBeInstanceOf(ConflictError);

    expect(db.voter.create).not.toHaveBeenCalled();
  });

  it('skips EPIC ID check when epicId is not provided', async () => {
    const voter = Factory.voter();
    db.voter.create.mockResolvedValue(voter);

    await AgentVoterService.createVoter(CANDIDATE_ID, { name: 'Ram', supportStatus: 'UNKNOWN', tags: [] });

    expect(db.voter.findFirst).not.toHaveBeenCalled();
  });
});

// ── softDeleteVoter ───────────────────────────────────────────────────────────

describe('AgentVoterService.softDeleteVoter', () => {
  it('sets deletedAt on the voter record', async () => {
    db.voter.findFirst.mockResolvedValue(Factory.voter());
    db.voter.update.mockResolvedValue({});

    await AgentVoterService.softDeleteVoter('v-1', CANDIDATE_ID);

    expect(db.voter.update).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ deletedAt: expect.any(Date) }) }),
    );
  });

  it('throws NotFoundError when voter does not exist', async () => {
    db.voter.findFirst.mockResolvedValue(null);

    await expect(AgentVoterService.softDeleteVoter('missing', CANDIDATE_ID)).rejects.toBeInstanceOf(NotFoundError);
  });
});

// ── bulkImportVoters ──────────────────────────────────────────────────────────

describe('AgentVoterService.bulkImportVoters', () => {
  it('creates new voters and skips duplicates', async () => {
    // First voter has no EPIC ID → no duplicate check
    // Second voter has an existing EPIC ID → skipped
    db.voter.findFirst
      .mockResolvedValueOnce(Factory.voter()) // duplicate found
      .mockResolvedValueOnce(null);           // no duplicate
    db.voter.create.mockResolvedValue(Factory.voter());

    const result = await AgentVoterService.bulkImportVoters(CANDIDATE_ID, [
      { name: 'Ram', supportStatus: 'UNKNOWN', tags: [], epicId: 'UP/15/001/111111' },
      { name: 'Sham', supportStatus: 'UNKNOWN', tags: [], epicId: 'UP/15/001/222222' },
    ]);

    expect(result.skipped).toBe(1);
    expect(result.created).toBe(1);
    expect(result.errors).toHaveLength(0);
  });

  it('returns errors for records that throw', async () => {
    db.voter.findFirst.mockResolvedValue(null); // no duplicate
    db.voter.create.mockRejectedValue(new Error('DB constraint'));

    const result = await AgentVoterService.bulkImportVoters(CANDIDATE_ID, [
      { name: 'Failing Voter', supportStatus: 'UNKNOWN', tags: [] },
    ]);

    expect(result.errors).toHaveLength(1);
    expect(result.errors[0]).toMatchObject({ index: 0, reason: 'DB constraint' });
    expect(result.created).toBe(0);
  });
});

// ── exportVoters ──────────────────────────────────────────────────────────────

describe('AgentVoterService.exportVoters', () => {
  it('returns a CSV string with a header row', async () => {
    db.voter.findMany.mockResolvedValue([]);

    const csv = await AgentVoterService.exportVoters(CANDIDATE_ID, {});

    expect(csv.startsWith('ID,Name,')).toBe(true);
    expect(csv.split('\n')[0]).toContain('Support Status');
  });

  it('includes one data row per voter', async () => {
    const voters = [
      { ...Factory.voter({ name: 'Ram Lal', boothNumber: 'B1', age: 35, gender: 'M' }), agent: null },
      { ...Factory.voter({ name: 'Sita Devi', boothNumber: 'B2', age: 28, gender: 'F' }), agent: null },
    ];
    db.voter.findMany.mockResolvedValue(voters);

    const csv = await AgentVoterService.exportVoters(CANDIDATE_ID, {});
    const lines = csv.split('\n');

    expect(lines).toHaveLength(3); // header + 2 rows
    expect(lines[1]).toContain('Ram Lal');
    expect(lines[2]).toContain('Sita Devi');
  });

  it('escapes double quotes in voter name', async () => {
    const voters = [
      { ...Factory.voter({ name: 'Ram "Bhai" Lal' }), agent: null },
    ];
    db.voter.findMany.mockResolvedValue(voters);

    const csv = await AgentVoterService.exportVoters(CANDIDATE_ID, {});

    expect(csv).toContain('"Ram ""Bhai"" Lal"');
  });
});

// ── bulkUpdateVoters ──────────────────────────────────────────────────────────

describe('AgentVoterService.bulkUpdateVoters', () => {
  it('updates support status for all matching voters', async () => {
    db.voter.updateMany.mockResolvedValue({ count: 3 });

    const result = await AgentVoterService.bulkUpdateVoters(
      CANDIDATE_ID,
      ['v-1', 'v-2', 'v-3'],
      { supportStatus: 'CONFIRMED_SUPPORTER' },
    );

    expect(result.updated).toBe(3);
    expect(db.voter.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ id: { in: ['v-1', 'v-2', 'v-3'] }, candidateId: CANDIDATE_ID }),
      }),
    );
  });

  it('returns 0 when ids array is empty', async () => {
    const result = await AgentVoterService.bulkUpdateVoters(CANDIDATE_ID, [], { supportStatus: 'UNKNOWN' });
    expect(result.updated).toBe(0);
    expect(db.voter.updateMany).not.toHaveBeenCalled();
  });

  it('throws when more than 500 ids provided', async () => {
    const ids = Array(501).fill('v-1');
    await expect(
      AgentVoterService.bulkUpdateVoters(CANDIDATE_ID, ids, { supportStatus: 'UNKNOWN' }),
    ).rejects.toThrow();
  });
});
