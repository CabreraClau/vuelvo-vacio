import { BadRequestException } from '@nestjs/common';
import { CreateReturnTrip } from '../domain/return-trip';
import { CreateShipment } from '../domain/shipment';

type RequestBody = Record<string, unknown>;

function requireBody(value: unknown): RequestBody {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new BadRequestException(
      'El cuerpo de la solicitud debe ser un objeto JSON.',
    );
  }

  return value as RequestBody;
}

function requireString(body: RequestBody, field: string): string {
  const value = body[field];

  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new BadRequestException(
      `El campo "${field}" es obligatorio y debe ser un texto.`,
    );
  }

  return value.trim();
}

function optionalString(body: RequestBody, field: string): string | undefined {
  const value = body[field];

  if (value === undefined || value === null || value === '') {
    return undefined;
  }

  if (typeof value !== 'string') {
    throw new BadRequestException(`El campo "${field}" debe ser un texto.`);
  }

  return value.trim() || undefined;
}

function requirePositiveNumber(body: RequestBody, field: string): number {
  const value = body[field];

  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) {
    throw new BadRequestException(
      `El campo "${field}" debe ser un número mayor que 0.`,
    );
  }

  return value;
}

function requireNonNegativeNumber(body: RequestBody, field: string): number {
  const value = body[field];

  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    throw new BadRequestException(
      `El campo "${field}" debe ser un número mayor o igual que 0.`,
    );
  }

  return value;
}

export function parseCreateReturnTrip(value: unknown): CreateReturnTrip {
  const body = requireBody(value);
  const notes = optionalString(body, 'notes');

  return {
    origin: requireString(body, 'origin'),
    destination: requireString(body, 'destination'),
    departureAt: requireString(body, 'departureAt'),
    vehicleType: requireString(body, 'vehicleType'),
    cargoType: requireString(body, 'cargoType'),
    availableKg: requirePositiveNumber(body, 'availableKg'),
    availablePallets: requireNonNegativeNumber(body, 'availablePallets'),
    carrierName: requireString(body, 'carrierName'),
    ...(notes === undefined ? {} : { notes }),
  };
}

export function parseCreateShipment(value: unknown): CreateShipment {
  const body = requireBody(value);
  const notes = optionalString(body, 'notes');

  return {
    origin: requireString(body, 'origin'),
    destination: requireString(body, 'destination'),
    pickupAt: requireString(body, 'pickupAt'),
    cargoType: requireString(body, 'cargoType'),
    weightKg: requirePositiveNumber(body, 'weightKg'),
    pallets: requireNonNegativeNumber(body, 'pallets'),
    companyName: requireString(body, 'companyName'),
    ...(notes === undefined ? {} : { notes }),
  };
}
