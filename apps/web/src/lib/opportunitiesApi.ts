import type { Opportunity } from "../types/opportunity";

type UnknownRecord = Record<string, unknown>;

const isRecord = (value: unknown): value is UnknownRecord =>
  typeof value === "object" && value !== null;

const readString = (record: UnknownRecord, ...keys: string[]) => {
  for (const key of keys) {
    if (typeof record[key] === "string" && record[key]) {
      return record[key] as string;
    }
  }
  return undefined;
};

const readNumber = (record: UnknownRecord, ...keys: string[]) => {
  for (const key of keys) {
    if (typeof record[key] === "number") {
      return record[key] as number;
    }
  }
  return undefined;
};

function toOpportunity(value: unknown, index: number): Opportunity | null {
  if (!isRecord(value)) return null;

  const origin = readString(value, "origin", "originCity");
  const destination = readString(value, "destination", "destinationCity");
  if (!origin || !destination) return null;

  return {
    id: readString(value, "id") ?? `opportunity-${index}`,
    origin,
    destination,
    departureAt: readString(value, "departureAt", "departureDate"),
    departureLabel: readString(value, "departureLabel"),
    vehicleType: readString(value, "vehicleType") ?? "Camión",
    cargoType: readString(value, "cargoType") ?? "Carga general",
    availableKg: readNumber(value, "availableKg", "capacityKg"),
    availablePallets: readNumber(value, "availablePallets", "pallets"),
    detourKm: readNumber(value, "detourKm"),
    carrierName:
      readString(value, "carrierName", "providerName") ?? "Transportista",
    verified: value.verified === true,
  };
}

export async function getOpportunities(signal?: AbortSignal) {
  const response = await fetch("/api/opportunities", {
    headers: { Accept: "application/json" },
    signal,
  });

  if (!response.ok) {
    throw new Error(`No se pudieron cargar las oportunidades (${response.status})`);
  }

  const body: unknown = await response.json();
  const list = Array.isArray(body)
    ? body
    : isRecord(body) && Array.isArray(body.opportunities)
      ? body.opportunities
      : [];

  return list
    .map((item, index) => toOpportunity(item, index))
    .filter((item): item is Opportunity => item !== null);
}
