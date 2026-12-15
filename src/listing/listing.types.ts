export interface VehicleListing {
    lotNumber: number | null;
    vehicleRef: number | null;
    keysAvailable: boolean | null;
    lastUpdated: Date;
    dateInStock: Date | null;
    /** null means the vehicle is still in stock. */
    dateOutStock: Date | null;
}
