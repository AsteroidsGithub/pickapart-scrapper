import { Vehicle } from './types/vehicle.js';
import { VehicleReferenceData } from './types/references.js';

export interface VehicleReferenceProvider {
    loadFor(vehicle: Readonly<Vehicle>): Promise<VehicleReferenceData>;
}

export class EmptyVehicleReferenceProvider implements VehicleReferenceProvider {
    async loadFor(): Promise<VehicleReferenceData> {
        return { transmissions: [] };
    }
}
