import { buildPagination, buildSort } from '../src/utils/pagination.js';

describe('pagination utils', () => {
  it('builds pagination with defaults', () => {
    const result = buildPagination();
    expect(result).toEqual({ skip: 0, take: 12, page: 1, limit: 12 });
  });

  it('builds pagination with custom values', () => {
    const result = buildPagination(3, 20);
    expect(result.skip).toBe(40);
    expect(result.take).toBe(20);
    expect(result.page).toBe(3);
  });

  it('builds sort queries', () => {
    const sort = buildSort('price:desc');
    expect(sort).toEqual({ price: 'desc' });
  });
});
