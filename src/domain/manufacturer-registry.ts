import type { VinNumber } from './vin-number.js';
import { WMI_PREFIX_FALLBACK, WMI_TO_MAKE } from './wmi-data.js';

/** Looks up a vehicle make from a VIN's World Manufacturer Identifier. */
export class ManufacturerRegistry {
    /**
     * @param byWmi    exact 3-character WMI -> make
     * @param byPrefix 2-character fallback, used only when the 3-character WMI is unknown
     */
    constructor(
        private readonly byWmi: Readonly<Record<string, string>>,
        private readonly byPrefix: Readonly<Record<string, string>>,
    ) {}

    /** A registry backed by the bundled tables. */
    static withDefaults(): ManufacturerRegistry {
        return new ManufacturerRegistry(WMI_TO_MAKE, WMI_PREFIX_FALLBACK);
    }

    /** @returns the make, or null for non-standard, NZ-assigned or unknown VINs. */
    lookup(vin: VinNumber): string | null {
        if (!vin.isStandard || vin.isNzAssigned) return null;
        return this.byWmi[vin.prefix(3)] ?? this.byPrefix[vin.prefix(2)] ?? null;
    }
}
