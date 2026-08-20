import { MarketplaceService } from '../src/marketplace/application/marketplace.service';
import { InvalidPublicationError } from '../src/marketplace/domain/publication-rules';

function futureDate(daysFromNow = 1): string {
  return new Date(Date.now() + daysFromNow * 86_400_000).toISOString();
}

describe('MarketplaceService', () => {
  it('creates a published return trip', () => {
    const marketplace = new MarketplaceService();

    const trip = marketplace.createTrip({
      origin: 'Rocha',
      destination: 'Montevideo',
      departureAt: futureDate(),
      vehicleType: 'Camión rígido',
      cargoType: 'Carga seca',
      availableKg: 7_500,
      availablePallets: 8,
      carrierName: 'Rutas del Este',
    });

    expect(trip).toMatchObject({
      origin: 'Rocha',
      destination: 'Montevideo',
      status: 'published',
    });
    expect(trip.id).toMatch(/^trip-/);
    expect(Number.isNaN(Date.parse(trip.createdAt))).toBe(false);
    expect(marketplace.listTrips()[0]).toEqual(trip);
  });

  it('shows a newly created trip as an unverified opportunity', () => {
    const marketplace = new MarketplaceService();
    const trip = marketplace.createTrip({
      origin: 'Melo',
      destination: 'Montevideo',
      departureAt: futureDate(2),
      vehicleType: 'Semirremolque',
      cargoType: 'Mercadería general',
      availableKg: 10_000,
      availablePallets: 0,
      carrierName: 'Camiones del Este',
    });

    expect(marketplace.listOpportunities()[0]).toMatchObject({
      id: trip.id,
      origin: 'Melo',
      destination: 'Montevideo',
      detourKm: 0,
      verified: false,
    });
  });

  it('creates a published shipment', () => {
    const marketplace = new MarketplaceService();

    const shipment = marketplace.createShipment({
      origin: 'Florida',
      destination: 'Montevideo',
      pickupAt: futureDate(),
      cargoType: 'Productos envasados',
      weightKg: 1_800,
      pallets: 3,
      companyName: 'Almacén Central',
    });

    expect(shipment.status).toBe('published');
    expect(shipment.id).toMatch(/^shipment-/);
    expect(marketplace.listShipments()[0]).toEqual(shipment);
  });

  it('rejects a trip whose route has the same origin and destination', () => {
    const marketplace = new MarketplaceService();

    expect(() =>
      marketplace.createTrip({
        origin: 'Montevideo',
        destination: ' montevideo ',
        departureAt: futureDate(),
        vehicleType: 'Semirremolque',
        cargoType: 'Carga seca',
        availableKg: 2_000,
        availablePallets: 2,
        carrierName: 'Rutas del Sur',
      }),
    ).toThrow(InvalidPublicationError);
  });

  it('rejects invalid or past publication dates', () => {
    const marketplace = new MarketplaceService();

    expect(() =>
      marketplace.createShipment({
        origin: 'Florida',
        destination: 'Montevideo',
        pickupAt: 'no-es-una-fecha',
        cargoType: 'Carga seca',
        weightKg: 1_000,
        pallets: 1,
        companyName: 'Almacén Central',
      }),
    ).toThrow('La fecha de retiro no es una fecha válida.');

    expect(() =>
      marketplace.createShipment({
        origin: 'Florida',
        destination: 'Montevideo',
        pickupAt: '2000-01-01T12:00:00.000Z',
        cargoType: 'Carga seca',
        weightKg: 1_000,
        pallets: 1,
        companyName: 'Almacén Central',
      }),
    ).toThrow('La fecha de retiro debe estar en el futuro.');
  });
});
