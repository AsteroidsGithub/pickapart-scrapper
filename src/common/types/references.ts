import { TransmissionType } from '../../drivetrain/drivetrain.types.js';

export interface TransmissionReference {
    make: string;
    model: string;
    yearFrom: number;
    yearTo: number;
    gears: number | null;
    type: TransmissionType;
}

export interface VehicleReferenceData {
    transmissions: readonly TransmissionReference[];
}
