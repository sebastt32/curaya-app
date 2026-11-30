import { getNextPageParam } from './pagination';

describe('getNextPageParam', () => {
  it('returns the next page while items remain', () => {
    expect(getNextPageParam({ items: [], total: 45, page: 1, pageSize: 20 })).toBe(2);
    expect(getNextPageParam({ items: [], total: 45, page: 2, pageSize: 20 })).toBe(3);
  });

  it('stops after the last page', () => {
    expect(getNextPageParam({ items: [], total: 45, page: 3, pageSize: 20 })).toBeUndefined();
    expect(getNextPageParam({ items: [], total: 40, page: 2, pageSize: 20 })).toBeUndefined();
    expect(getNextPageParam({ items: [], total: 0, page: 1, pageSize: 20 })).toBeUndefined();
  });
});
