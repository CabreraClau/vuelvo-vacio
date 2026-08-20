import { BadRequestException } from '@nestjs/common';
import {
  parseCreateReturnTrip,
  parseCreateShipment,
} from '../src/marketplace/http/request-validation';

describe('marketplace request validation', () => {
  it('rejects a trip without an origin', () => {
    expect(() =>
      parseCreateReturnTrip({
        origin: '   ',
        destination: 'Montevideo',
        departureAt: '2026-08-25T07:00:00-03:00',
        vehicleType: 'Camión rígido',
        cargoType: 'Carga seca',
        availableKg: 2_000,
        availablePallets: 0,
        carrierName: 'Rutas del Este',
      }),
    ).toThrow(
      new BadRequestException(
        'El campo "origin" es obligatorio y debe ser un texto.',
      ),
    );
  });

  it('rejects a shipment with a non-positive weight', () => {
    expect(() =>
      parseCreateShipment({
        origin: 'Florida',
        destination: 'Montevideo',
        pickupAt: '2026-08-25T11:00:00-03:00',
        cargoType: 'Productos envasados',
        weightKg: 0,
        pallets: 0,
        companyName: 'Almacén Central',
      }),
    ).toThrow(
      new BadRequestException(
        'El campo "weightKg" debe ser un número mayor que 0.',
      ),
    );
  });

  it('accepts zero pallets for both publication types', () => {
    expect(
      parseCreateReturnTrip({
        origin: 'Rocha',
        destination: 'Montevideo',
        departureAt: '2026-08-25T07:00:00-03:00',
        vehicleType: 'Camión rígido',
        cargoType: 'Carga a granel',
        availableKg: 7_500,
        availablePallets: 0,
        carrierName: 'Rutas del Este',
      }).availablePallets,
    ).toBe(0);

    expect(
      parseCreateShipment({
        origin: 'Florida',
        destination: 'Montevideo',
        pickupAt: '2026-08-25T11:00:00-03:00',
        cargoType: 'Carga a granel',
        weightKg: 1_800,
        pallets: 0,
        companyName: 'Almacén Central',
      }).pallets,
    ).toBe(0);
  });
});
