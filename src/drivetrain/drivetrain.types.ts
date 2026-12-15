export interface Drivetrain {
    type: TransmissionType | null;
    gears: number | null;
    setup: string | null;
}

export type TransmissionType = 'AUTO' | 'MANUAL' | 'CVT' | 'DUAL_CLUTCH';
