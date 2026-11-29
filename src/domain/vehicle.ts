// Anything the page might not tell us is `| null`. No sentinel values like 0, '' or new Date(0).

export interface VehicleListing {
    lotNumber: number | null;
    vehicleRef: number | null;
    keysAvailable: boolean | null;
    lastUpdated: Date;
    dateInStock: Date | null;
    /** null means the vehicle is still in stock. */
    dateOutStock: Date | null;
}

export interface VehicleDetails {
    make: string | null;
    model: string | null;
    year: number | null;
    odometerKm: number | null;
}

export interface Vin {
    vinNumber: string | null;
    /** 17 characters, no I/O/Q. Japanese chassis numbers and short codes are not "standard". */
    standard: boolean;
    /** Only meaningful for North American style VINs, but a pass is strong evidence. */
    checkDigitValid: boolean;
}

export interface Engine {
    code: string | null;
    serial: string | null;
    capacityCc: number | null;
    fuel: string | null;
    features: string[];
}

export interface Drivetrain {
    transmission: string | null;
    drivetrain: string | null;
}

export interface Parts {
    [label: string]: {
        sold: boolean | null;
        price: number | null;
    };
}

export interface Vehicle {
    listing: VehicleListing;
    details: VehicleDetails;
    vin: Vin;
    engine: Engine;
    drivetrain: Drivetrain;
    parts: Parts;
}
