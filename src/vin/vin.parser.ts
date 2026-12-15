import { NaAwareParser } from '../common/parser.js';
import { Parsed } from '../common/types/parser.js';
import { VinStandard, VinType } from './vin.types.js';

export class VinNumberParser extends NaAwareParser<VinType> {
    getWMI(cleaned: string): string | null {
        if (cleaned.length < 3) return null;
        return cleaned.slice(0, 3).toUpperCase();
    }

    determineStandard(cleaned: string): VinStandard {
        const firstChar = cleaned[0]?.toUpperCase() ?? '';
        const isLimited = cleaned[2] === '9';

        const isNorthAmerica =
            ['1', '4', '5'].includes(firstChar) ||
            (firstChar === '7' &&
                ['A', 'B', 'C', 'D', 'E'].includes(
                    cleaned[1]?.toUpperCase() ?? '',
                ));

        const isEurope = firstChar >= 'S' && firstChar <= 'Z';

        if (isNorthAmerica) {
            return isLimited ? VinStandard.NA_LIMITED : VinStandard.NA;
        }

        if (isEurope && isLimited) {
            return VinStandard.EU_LIMITED;
        }

        return VinStandard.ISO_3779;
    }

    protected override parseValue(cleaned: string): Parsed<VinType> {
        const standard = this.determineStandard(cleaned);

        if (standard === VinStandard.ISO_3779) {
            return this.ok({
                number: cleaned,
                standard,
                manufacturer: cleaned.slice(0, 3),
                vehicleDescriptor: cleaned.slice(3, 9),
                vehicleIdentifier: cleaned.slice(9, 17),
            });
        }

        if (standard === VinStandard.EU_LIMITED) {
            return this.ok({
                number: cleaned,
                standard,
                manufacturer: cleaned.slice(0, 2),
                vehicleDescriptor: cleaned.slice(3, 9),
                vehicleIdentifier: cleaned.slice(9, 11) + cleaned.slice(14, 17),
                manufacturerCode: cleaned.slice(11, 14),
            });
        }

        if (standard === VinStandard.NA) {
            return this.ok({
                number: cleaned,
                standard,
                manufacturer: cleaned.slice(0, 3),
                vehicleAttribute: cleaned.slice(3, 8),
                checkDigit: cleaned[8],
                modelYear: cleaned[9],
                plantCode: cleaned[10],
                serialNumber: cleaned.slice(11, 17),
            });
        }

        if (standard === VinStandard.NA_LIMITED) {
            return this.ok({
                number: cleaned,
                standard,
                manufacturer: cleaned.slice(0, 2),
                vehicleAttribute: cleaned.slice(3, 8),
                checkDigit: cleaned[8],
                modelYear: cleaned[9],
                plantCode: cleaned[10],
                manufacturerCode: cleaned.slice(11, 14),
                productionNumber: cleaned.slice(14, 17),
            });
        }

        return this.ok({
            number: cleaned,
            standard: this.determineStandard(cleaned),
        });
    }
}
