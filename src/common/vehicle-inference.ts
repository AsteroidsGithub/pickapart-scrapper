import { ParseSession } from './session-parser.js';
import { VehicleReferenceData } from './types/references.js';
import { Vehicle } from './types/vehicle.js';

export interface VehicleInferer {
    infer(
        vehicle: Vehicle,
        references: VehicleReferenceData,
        session: ParseSession,
    ): void;
}

export class VehicleInferencePipeline {
    constructor(private readonly inferers: readonly VehicleInferer[]) {}

    run(
        vehicle: Vehicle,
        references: VehicleReferenceData,
        session: ParseSession,
    ): void {
        for (const inferer of this.inferers) {
            inferer.infer(vehicle, references, session);
        }
    }
}
