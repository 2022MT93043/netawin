import { getPaginationOffset } from '../../src/utils/pagination';

describe('getPaginationOffset', () => {
  it('returns 0 for page 1', () => {
    expect(getPaginationOffset(1, 20)).toBe(0);
  });

  it('returns limit for page 2', () => {
    expect(getPaginationOffset(2, 20)).toBe(20);
  });

  it('calculates offset for arbitrary pages', () => {
    expect(getPaginationOffset(5, 10)).toBe(40);
    expect(getPaginationOffset(3, 25)).toBe(50);
  });

  it('works with limit of 1', () => {
    expect(getPaginationOffset(10, 1)).toBe(9);
  });
});
