import { Module } from '@nestjs/common';
import { ListFeaturedOpportunitiesUseCase } from './application/list-featured-opportunities.use-case';
import { OpportunitiesController } from './http/opportunities.controller';

@Module({
  controllers: [OpportunitiesController],
  providers: [ListFeaturedOpportunitiesUseCase],
})
export class MarketplaceModule {}
