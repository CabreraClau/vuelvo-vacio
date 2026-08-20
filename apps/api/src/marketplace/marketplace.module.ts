import { Module } from '@nestjs/common';
import { MarketplaceService } from './application/marketplace.service';
import { OpportunitiesController } from './http/opportunities.controller';
import { ShipmentsController } from './http/shipments.controller';
import { TripsController } from './http/trips.controller';

@Module({
  controllers: [OpportunitiesController, TripsController, ShipmentsController],
  providers: [MarketplaceService],
})
export class MarketplaceModule {}
