export type Shipment = Readonly<{
  id: string;
  origin: string;
  destination: string;
  pickupAt: string;
  cargoType: string;
  weightKg: number;
  pallets: number;
  companyName: string;
  notes?: string;
  status: 'published';
  createdAt: string;
}>;

export type CreateShipment = Omit<Shipment, 'id' | 'status' | 'createdAt'>;
