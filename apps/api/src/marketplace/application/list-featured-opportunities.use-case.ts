import { Injectable } from '@nestjs/common';
import { Opportunity } from '../domain/opportunity';

const FEATURED_OPPORTUNITIES: readonly Opportunity[] = [
  {
    id: 'opp-001',
    origin: 'Montevideo',
    destination: 'Paysandú',
    departureAt: '2026-08-22T08:30:00-03:00',
    vehicleType: 'Semirremolque',
    cargoType: 'Carga seca',
    availableKg: 12_000,
    availablePallets: 14,
    detourKm: 8,
    carrierName: 'Transportes del Litoral',
    verified: true,
  },
  {
    id: 'opp-002',
    origin: 'Tacuarembó',
    destination: 'Canelones',
    departureAt: '2026-08-23T06:00:00-03:00',
    vehicleType: 'Camión con zorra',
    cargoType: 'Mercadería general',
    availableKg: 18_000,
    availablePallets: 20,
    detourKm: 12,
    carrierName: 'Ruta Norte',
    verified: true,
  },
  {
    id: 'opp-003',
    origin: 'Colonia del Sacramento',
    destination: 'Montevideo',
    departureAt: '2026-08-24T15:00:00-03:00',
    vehicleType: 'Furgón cerrado',
    cargoType: 'Carga palletizada',
    availableKg: 4_500,
    availablePallets: 6,
    detourKm: 5,
    carrierName: 'Carga Oriental',
    verified: false,
  },
];

@Injectable()
export class ListFeaturedOpportunitiesUseCase {
  execute(): readonly Opportunity[] {
    return FEATURED_OPPORTUNITIES;
  }
}
