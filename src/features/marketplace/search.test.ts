import { EMPTY_FILTERS, buildSearchQuery, countActiveFilters, formatRating } from './search';

describe('buildSearchQuery', () => {
  it('sends only the defaults when nothing is filtered', () => {
    expect(buildSearchQuery('', EMPTY_FILTERS, 1)).toEqual({ sort: 'relevance', page: 1, pageSize: 20 });
  });

  it('maps every filter to the contract query', () => {
    expect(
      buildSearchQuery(
        '  fisioterapia ',
        {
          categoryId: 3,
          specialtyId: 2,
          city: ' Medellín ',
          modality: 'home_visit',
          minPrice: '50.000',
          maxPrice: '$120.000',
          verifiedOnly: true,
          sort: 'price_asc',
        },
        2,
      ),
    ).toEqual({
      q: 'fisioterapia',
      categoryId: 3,
      specialtyId: 2,
      city: 'Medellín',
      modality: 'home_visit',
      minPrice: 50000,
      maxPrice: 120000,
      verifiedOnly: true,
      sort: 'price_asc',
      page: 2,
      pageSize: 20,
    });
  });

  it('ignores unparseable prices', () => {
    const query = buildSearchQuery('', { ...EMPTY_FILTERS, minPrice: 'abc' }, 1);
    expect(query).not.toHaveProperty('minPrice');
  });
});

describe('countActiveFilters', () => {
  it('counts filters but not the sort order', () => {
    expect(countActiveFilters(EMPTY_FILTERS)).toBe(0);
    expect(
      countActiveFilters({ ...EMPTY_FILTERS, city: 'Cali', verifiedOnly: true, sort: 'rating', minPrice: '1' }),
    ).toBe(3);
  });
});

describe('formatRating', () => {
  it('shows the average with a comma and the count', () => {
    expect(formatRating({ average: 4.8, count: 12 })).toBe('★ 4,8 (12)');
    expect(formatRating({ average: 5, count: 1 })).toBe('★ 5,0 (1)');
  });

  it('says when there are no reviews', () => {
    expect(formatRating({ average: null, count: 0 })).toBe('Sin reseñas');
  });
});
