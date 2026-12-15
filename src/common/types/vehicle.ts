import { VehicleDetails } from '../../details/details.types.js';
import { Drivetrain } from '../../drivetrain/drivetrain.types.js';
import { Engine } from '../../engine/engine.types.js';
import { VehicleListing } from '../../listing/listing.types.js';
import { VinType } from '../../vin/vin.types.js';
import { Issue } from './issue.js';

export interface Vehicle {
    details: VehicleDetails;
    listing: VehicleListing;
    vin: VinType;
    engine: Engine;
    drivetrain: Drivetrain;
}

export interface ParsedVehicleRecord {
    vehicle: Vehicle;
    issues: readonly Issue[];
    source: Record<string, string>;
    unmapped: Record<string, string>;
}

export interface ScrapedVehicleRecord extends ParsedVehicleRecord {
    url: string;
    scrapedAt: unknown;
}
