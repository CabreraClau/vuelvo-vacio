import { Controller, Get } from '@nestjs/common';
import { MarketplaceService } from '../application/marketplace.service';
import { Opportunity } from '../domain/opportunity';

@Controller('opportunities')
export class OpportunitiesController {
  constructor(private readonly marketplace: MarketplaceService) {}

  @Get()
  list(): { opportunities: readonly Opportunity[] } {
    return {
      opportunities: this.marketplace.listOpportunities(),
    };
  }
}
