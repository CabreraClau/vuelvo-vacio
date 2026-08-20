import { Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { Opportunity } from '../domain/opportunity';
import {
  assertValidReturnTrip,
  assertValidShipment,
} from '../domain/publication-rules';
import { CreateReturnTrip, ReturnTrip } from '../domain/return-trip';
import { CreateShipment, Shipment } from '../domain/shipment';

type OpportunityMetadata = Readonly<{
  detourKm: number;
  verified: boolean;
}>;

const SEEDED_TRIPS: readonly ReturnTrip[] = [
  {
    id: 'trip-001',
    origin: 'Montevideo',
    destination: 'Paysandú',
    departureAt: '2026-08-22T08:30:00-03:00',
    vehicleType: 'Semirremolque',
    cargoType: 'Carga seca',
    availableKg: 12_000,
    availablePallets: 14,
    carrierName: 'Transportes del Litoral',
    notes: 'Carga lateral disponible.',
    status: 'published',
    createdAt: '2026-08-20T09:00:00-03:00',
  },
  {
    id: 'trip-002',
    origin: 'Tacuarembó',
    destination: 'Canelones',
    departureAt: '2026-08-23T06:00:00-03:00',
    vehicleType: 'Camión con zorra',
    cargoType: 'Mercadería general',
    availableKg: 18_000,
    availablePallets: 20,
    carrierName: 'Ruta Norte',
    status: 'published',
    createdAt: '2026-08-20T09:15:00-03:00',
  },
  {
    id: 'trip-003',
    origin: 'Colonia del Sacramento',
    destination: 'Montevideo',
    departureAt: '2026-08-24T15:00:00-03:00',
    vehicleType: 'Furgón cerrado',
    cargoType: 'Carga palletizada',
    availableKg: 4_500,
    availablePallets: 6,
    carrierName: 'Carga Oriental',
    status: 'published',
    createdAt: '2026-08-20T09:30:00-03:00',
  },
];

const SEEDED_SHIPMENTS: readonly Shipment[] = [
  {
    id: 'shipment-001',
    origin: 'Montevideo',
    destination: 'Salto',
    pickupAt: '2026-08-22T10:00:00-03:00',
    cargoType: 'Alimentos secos',
    weightKg: 8_000,
    pallets: 10,
    companyName: 'Distribuidora del Sur',
    status: 'published',
    createdAt: '2026-08-20T10:00:00-03:00',
  },
  {
    id: 'shipment-002',
    origin: 'Durazno',
    destination: 'Canelones',
    pickupAt: '2026-08-23T13:30:00-03:00',
    cargoType: 'Insumos agrícolas',
    weightKg: 3_500,
    pallets: 4,
    companyName: 'Campo Central',
    notes: 'Retiro con horario coordinado.',
    status: 'published',
    createdAt: '2026-08-20T10:15:00-03:00',
  },
];

const SEEDED_OPPORTUNITY_METADATA = new Map<string, OpportunityMetadata>([
  ['trip-001', { detourKm: 8, verified: true }],
  ['trip-002', { detourKm: 12, verified: true }],
  ['trip-003', { detourKm: 5, verified: false }],
]);

@Injectable()
export class MarketplaceService {
  private readonly trips: ReturnTrip[] = [...SEEDED_TRIPS];
  private readonly shipments: Shipment[] = [...SEEDED_SHIPMENTS];
  private readonly opportunityMetadata = new Map(SEEDED_OPPORTUNITY_METADATA);

  listTrips(): readonly ReturnTrip[] {
    return [...this.trips];
  }

  createTrip(input: CreateReturnTrip): ReturnTrip {
    assertValidReturnTrip(input);

    const trip: ReturnTrip = {
      ...input,
      id: `trip-${randomUUID()}`,
      status: 'published',
      createdAt: new Date().toISOString(),
    };

    this.trips.unshift(trip);
    this.opportunityMetadata.set(trip.id, { detourKm: 0, verified: false });

    return trip;
  }

  listShipments(): readonly Shipment[] {
    return [...this.shipments];
  }

  createShipment(input: CreateShipment): Shipment {
    assertValidShipment(input);

    const shipment: Shipment = {
      ...input,
      id: `shipment-${randomUUID()}`,
      status: 'published',
      createdAt: new Date().toISOString(),
    };

    this.shipments.unshift(shipment);

    return shipment;
  }

  listOpportunities(): readonly Opportunity[] {
    return this.trips.map((trip) => {
      const metadata = this.opportunityMetadata.get(trip.id) ?? {
        detourKm: 0,
        verified: false,
      };

      return {
        id: trip.id,
        origin: trip.origin,
        destination: trip.destination,
        departureAt: trip.departureAt,
        vehicleType: trip.vehicleType,
        cargoType: trip.cargoType,
        availableKg: trip.availableKg,
        availablePallets: trip.availablePallets,
        detourKm: metadata.detourKm,
        carrierName: trip.carrierName,
        verified: metadata.verified,
      };
    });
  }
}
