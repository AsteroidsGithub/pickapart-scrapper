import { Field } from '../common/field.js';
import { ParseSession } from '../common/session-parser.js';
import { Section } from '../common/types/section.js';
import { VinNumberParser } from './vin.parser.js';
import { Vin, VinType } from './vin.types.js';

export class VinSection implements Section<Vin> {
    private static readonly vin = new Field(
        'vin',
        ['VIN', 'VinNumber', 'Vehicle Identification Number'],
        new VinNumberParser(),
    );

    parse(session: ParseSession): VinType {
        const vin = session.read(VinSection.vin);

        if (!vin) {
            return {
                number: null,
                standard: null,
            };
        }

        return vin as VinType;
    }
}
