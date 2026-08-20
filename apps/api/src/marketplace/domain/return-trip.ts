export type ReturnTrip = Readonly<{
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
  status: 'published';
  createdAt: string;
}>;

export type CreateReturnTrip = Omit<ReturnTrip, 'id' | 'status' | 'createdAt'>;
