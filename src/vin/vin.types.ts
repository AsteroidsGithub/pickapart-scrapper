export enum VinStandard {
    ISO_3779 = 'ISO 3779',
    EU_LIMITED = 'EU limited',
    NA = 'NA',
    NA_LIMITED = 'NA limited',
}

export interface Vin {
    number: string | null;
    standard: VinStandard | null;
}

export interface ISOVin extends Vin {
    readonly standard: VinStandard.ISO_3779;
    manufacturer: string; // 1-3
    vehicleDescriptor: string; // 4-9
    vehicleIdentifier: string; // 10-17
}

export interface EULimitedVin extends Vin {
    readonly standard: VinStandard.EU_LIMITED;
    manufacturer: string; // 1-2
    // 3 is always 9
    vehicleDescriptor: string; // 4-9
    vehicleIdentifier: string; // 10-11 and 15-17
    manufacturerCode: string; // 12-14
}

export interface NAVin extends Vin {
    readonly standard: VinStandard.NA;
    manufacturer: string; // 1-3
    vehicleAttribute: string; // 4-8
    checkDigit: string; // 9
    modelYear: string; // 10
    plantCode: string; // 11
    serialNumber: string; // 12-17
}

export interface NALimitedVin extends Vin {
    readonly standard: VinStandard.NA_LIMITED;
    manufacturer: string; // 1-2
    // 3 is always 9
    vehicleAttribute: string; // 4-8
    checkDigit: string; // 9
    modelYear: string; // 10
    plantCode: string; // 11
    manufacturerCode: string; // 12-14
    productionNumber: string; // 14-17
}

export type VinType = Vin | ISOVin | EULimitedVin | NAVin | NALimitedVin;
