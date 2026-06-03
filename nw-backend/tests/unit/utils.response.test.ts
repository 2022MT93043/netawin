import { buildPaginationMeta } from '../../src/utils/response';

describe('buildPaginationMeta', () => {
  it('calculates totalPages correctly', () => {
    const meta = buildPaginationMeta(100, 1, 10);
    expect(meta.totalPages).toBe(10);
  });

  it('sets hasNext true when more pages exist', () => {
    expect(buildPaginationMeta(50, 1, 10).hasNext).toBe(true);
  });

  it('sets hasNext false on the last page', () => {
    expect(buildPaginationMeta(50, 5, 10).hasNext).toBe(false);
  });

  it('sets hasPrev false on page 1', () => {
    expect(buildPaginationMeta(50, 1, 10).hasPrev).toBe(false);
  });

  it('sets hasPrev true on page 2+', () => {
    expect(buildPaginationMeta(50, 2, 10).hasPrev).toBe(true);
  });

  it('handles single page correctly', () => {
    const meta = buildPaginationMeta(5, 1, 20);
    expect(meta.totalPages).toBe(1);
    expect(meta.hasNext).toBe(false);
    expect(meta.hasPrev).toBe(false);
  });

  it('rounds up totalPages for partial last page', () => {
    // 11 items / 10 per page = 2 pages
    expect(buildPaginationMeta(11, 1, 10).totalPages).toBe(2);
  });

  it('handles zero total', () => {
    const meta = buildPaginationMeta(0, 1, 20);
    expect(meta.totalPages).toBe(0);
    expect(meta.hasNext).toBe(false);
    expect(meta.total).toBe(0);
  });

  it('returns all expected fields', () => {
    const meta = buildPaginationMeta(100, 3, 10);
    expect(meta).toEqual({
      page:       3,
      limit:      10,
      total:      100,
      totalPages: 10,
      hasNext:    true,
      hasPrev:    true,
    });
  });
});
