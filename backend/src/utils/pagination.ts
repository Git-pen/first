export function buildPagination(page = 1, limit = 12) {
  const safePage = Number(page) > 0 ? Number(page) : 1;
  const safeLimit = Number(limit) > 0 && Number(limit) <= 100 ? Number(limit) : 12;
  const skip = (safePage - 1) * safeLimit;

  return { skip, take: safeLimit, page: safePage, limit: safeLimit };
}

export function buildSort(sort?: string) {
  if (!sort) return undefined;
  const [field, direction] = sort.split(':');
  return { [field]: direction === 'desc' ? 'desc' : 'asc' };
}
