import { Controller, Get } from '@nestjs/common';
import { ListFeaturedOpportunitiesUseCase } from '../application/list-featured-opportunities.use-case';
import { Opportunity } from '../domain/opportunity';

@Controller('opportunities')
export class OpportunitiesController {
  constructor(
    private readonly listFeaturedOpportunities: ListFeaturedOpportunitiesUseCase,
  ) {}

  @Get()
  list(): { opportunities: readonly Opportunity[] } {
    return {
      opportunities: this.listFeaturedOpportunities.execute(),
    };
  }
}
