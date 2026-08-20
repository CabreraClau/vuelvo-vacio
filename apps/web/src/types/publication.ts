export type Trip = {
  id: string;
  origin: string;
  destination: string;
  departureAt: string;
  vehicleType: string;
  cargoType: string;
  availableKg: number;
  availablePallets: number;
  carrierName: string;
  notes?: string;
  status?: string;
};

export type Shipment = {
  id: string;
  origin: string;
  destination: string;
  pickupAt: string;
  cargoType: string;
  weightKg: number;
  pallets: number;
  companyName: string;
  notes?: string;
  status?: string;
};

export type CreateTripInput = Omit<Trip, "id" | "status">;

export type CreateShipmentInput = Omit<Shipment, "id" | "status">;
