import { ListFeaturedOpportunitiesUseCase } from '../src/marketplace/application/list-featured-opportunities.use-case';

describe('ListFeaturedOpportunitiesUseCase', () => {
  it('returns the featured backhaul opportunities', () => {
    const useCase = new ListFeaturedOpportunitiesUseCase();

    const opportunities = useCase.execute();

    expect(opportunities).toHaveLength(3);
    expect(opportunities[0]).toMatchObject({
      origin: 'Montevideo',
      destination: 'Paysandú',
      verified: true,
    });
    expect(opportunities.every(({ availableKg }) => availableKg > 0)).toBe(true);
  });
});
