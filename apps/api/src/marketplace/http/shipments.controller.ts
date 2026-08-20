import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Post,
} from '@nestjs/common';
import { MarketplaceService } from '../application/marketplace.service';
import { InvalidPublicationError } from '../domain/publication-rules';
import { Shipment } from '../domain/shipment';
import { parseCreateShipment } from './request-validation';

@Controller('shipments')
export class ShipmentsController {
  constructor(private readonly marketplace: MarketplaceService) {}

  @Get()
  list(): { shipments: readonly Shipment[] } {
    return { shipments: this.marketplace.listShipments() };
  }

  @Post()
  create(@Body() body: unknown): Shipment {
    try {
      return this.marketplace.createShipment(parseCreateShipment(body));
    } catch (error: unknown) {
      if (error instanceof InvalidPublicationError) {
        throw new BadRequestException(error.message);
      }
      throw error;
    }
  }
}
