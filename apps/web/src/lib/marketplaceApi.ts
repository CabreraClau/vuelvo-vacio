import type {
  CreateShipmentInput,
  CreateTripInput,
  Shipment,
  Trip,
} from "../types/publication";

type CollectionResponse<T> = Record<string, T[]>;

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    ...init,
    headers: {
      Accept: "application/json",
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
      ...init?.headers,
    },
  });

  if (!response.ok) {
    let message = `La solicitud falló (${response.status})`;
    try {
      const body = (await response.json()) as { message?: string | string[] };
      if (Array.isArray(body.message)) message = body.message.join(". ");
      if (typeof body.message === "string") message = body.message;
    } catch {
      // The status code is enough when the server does not return JSON.
    }
    throw new Error(message);
  }

  return (await response.json()) as T;
}

function readCollection<T>(body: T[] | CollectionResponse<T>, key: string): T[] {
  if (Array.isArray(body)) return body;
  return Array.isArray(body[key]) ? body[key] : [];
}

export async function getTrips(signal?: AbortSignal): Promise<Trip[]> {
  const body = await request<Trip[] | CollectionResponse<Trip>>("/api/trips", {
    signal,
  });
  return readCollection(body, "trips");
}

export async function getShipments(signal?: AbortSignal): Promise<Shipment[]> {
  const body = await request<Shipment[] | CollectionResponse<Shipment>>(
    "/api/shipments",
    { signal },
  );
  return readCollection(body, "shipments");
}

export async function createTrip(input: CreateTripInput): Promise<Trip> {
  const body = await request<Trip | { trip: Trip }>("/api/trips", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return "trip" in body ? body.trip : body;
}

export async function createShipment(
  input: CreateShipmentInput,
): Promise<Shipment> {
  const body = await request<Shipment | { shipment: Shipment }>("/api/shipments", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return "shipment" in body ? body.shipment : body;
}
