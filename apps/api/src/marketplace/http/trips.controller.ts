import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Post,
} from '@nestjs/common';
import { MarketplaceService } from '../application/marketplace.service';
import { InvalidPublicationError } from '../domain/publication-rules';
import { ReturnTrip } from '../domain/return-trip';
import { parseCreateReturnTrip } from './request-validation';

@Controller('trips')
export class TripsController {
  constructor(private readonly marketplace: MarketplaceService) {}

  @Get()
  list(): { trips: readonly ReturnTrip[] } {
    return { trips: this.marketplace.listTrips() };
  }

  @Post()
  create(@Body() body: unknown): ReturnTrip {
    try {
      return this.marketplace.createTrip(parseCreateReturnTrip(body));
    } catch (error: unknown) {
      if (error instanceof InvalidPublicationError) {
        throw new BadRequestException(error.message);
      }
      throw error;
    }
  }
}
