import type { Vin } from '../domain/vehicle.js';
import type { VinNumber } from '../domain/vin-number.js';
import { Field } from '../parsing/field.js';
import { VinNumberParser } from '../parsing/field-parsers.js';
import type { ParseSession } from '../parsing/parse-session.js';

export interface VinSectionResult {
    /** The serialisable summary stored on the vehicle. */
    vin: Vin;
    /** The rich object other sections use for inference. */
    number: VinNumber | null;
}

/** Reads the VIN and summarises what can be known about it. */
export class VinSection {
    private static readonly vin = new Field(
        'vin',
        ['VinNumber', 'VIN', 'Chassis'],
        new VinNumberParser(),
    );

    parse(session: ParseSession): VinSectionResult {
        const number = session.read(VinSection.vin);
        return {
            number,
            vin: {
                vinNumber: number?.value ?? null,
                standard: number?.isStandard ?? false,
                checkDigitValid: number?.hasValidCheckDigit() ?? false,
            },
        };
    }
}
