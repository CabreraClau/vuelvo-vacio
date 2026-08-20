export type Opportunity = Readonly<{
  id: string;
  origin: string;
  destination: string;
  departureAt: string;
  vehicleType: string;
  cargoType: string;
  availableKg: number;
  availablePallets: number;
  detourKm: number;
  carrierName: string;
  verified: boolean;
}>;
