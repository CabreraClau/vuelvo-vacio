export type Opportunity = {
  id: string;
  origin: string;
  destination: string;
  departureAt?: string;
  departureLabel?: string;
  vehicleType: string;
  cargoType: string;
  availableKg?: number;
  availablePallets?: number;
  detourKm?: number;
  carrierName: string;
  verified: boolean;
};
