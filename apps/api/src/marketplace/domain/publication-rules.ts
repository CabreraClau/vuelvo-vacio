import type { CreateReturnTrip } from './return-trip';
import type { CreateShipment } from './shipment';

export class InvalidPublicationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidPublicationError';
  }
}

function assertText(value: string, label: string): void {
  if (value.trim().length === 0) {
    throw new InvalidPublicationError(`${label} es obligatorio.`);
  }
}

function assertRoute(origin: string, destination: string): void {
  assertText(origin, 'El origen');
  assertText(destination, 'El destino');

  if (
    origin.trim().toLocaleLowerCase('es-UY') ===
    destination.trim().toLocaleLowerCase('es-UY')
  ) {
    throw new InvalidPublicationError(
      'El origen y el destino deben ser diferentes.',
    );
  }
}

function assertFutureDate(value: string, label: string): void {
  const timestamp = Date.parse(value);

  if (Number.isNaN(timestamp)) {
    throw new InvalidPublicationError(`${label} no es una fecha válida.`);
  }

  if (timestamp <= Date.now()) {
    throw new InvalidPublicationError(`${label} debe estar en el futuro.`);
  }
}

function assertCapacity(value: number, label: string): void {
  if (!Number.isFinite(value) || value <= 0) {
    throw new InvalidPublicationError(`${label} debe ser mayor que 0.`);
  }
}

function assertPallets(value: number): void {
  if (!Number.isInteger(value) || value < 0) {
    throw new InvalidPublicationError(
      'La cantidad de pallets debe ser un entero mayor o igual que 0.',
    );
  }
}

function assertNotes(notes: string | undefined): void {
  if (notes !== undefined && notes.length > 500) {
    throw new InvalidPublicationError(
      'Las observaciones no pueden superar los 500 caracteres.',
    );
  }
}

export function assertValidReturnTrip(input: CreateReturnTrip): void {
  assertRoute(input.origin, input.destination);
  assertFutureDate(input.departureAt, 'La fecha de salida');
  assertText(input.vehicleType, 'El tipo de vehículo');
  assertText(input.cargoType, 'El tipo de carga');
  assertText(input.carrierName, 'El transportista');
  assertCapacity(input.availableKg, 'La capacidad disponible');
  assertPallets(input.availablePallets);
  assertNotes(input.notes);
}

export function assertValidShipment(input: CreateShipment): void {
  assertRoute(input.origin, input.destination);
  assertFutureDate(input.pickupAt, 'La fecha de retiro');
  assertText(input.cargoType, 'El tipo de carga');
  assertText(input.companyName, 'La empresa');
  assertCapacity(input.weightKg, 'El peso');
  assertPallets(input.pallets);
  assertNotes(input.notes);
}
