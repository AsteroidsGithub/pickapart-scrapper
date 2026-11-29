import { VinNumber } from '../domain/vin-number.js';
import type { FieldParser, Parsed } from './field.js';

/**
 * Template for parsers: strips markup leftovers (leading colons/whitespace), reports blank and
 * N/A-style values as `missing`, and only then hands real content to `parseValue`.
 */
export abstract class NaAwareParser<T> implements FieldParser<T> {
    private static readonly NA_VALUES = new Set([
        '',
        'na',
        'n/a',
        'n.a.',
        'unknown',
        'none',
        'nil',
        '-',
        '--',
    ]);

    /** @inheritdoc */
    parse(raw: string): Parsed<T> {
        const cleaned = raw.replace(/^[:\s]+/, '').trim();
        if (NaAwareParser.NA_VALUES.has(cleaned.toLowerCase()))
            return { status: 'missing' };
        return this.parseValue(cleaned);
    }

    /** Parses a cleaned, non-blank string. */
    protected abstract parseValue(cleaned: string): Parsed<T>;

    protected ok(value: T): Parsed<T> {
        return { status: 'ok', value };
    }

    protected invalid(reason: string): Parsed<T> {
        return { status: 'invalid', reason };
    }
}

/** Free text, kept as written. */
export class TextParser extends NaAwareParser<string> {
    protected override parseValue(cleaned: string): Parsed<string> {
        return this.ok(cleaned);
    }
}

/** Comma-separated list, e.g. "DOHC, 2.0L, Turbo". */
export class ListParser extends NaAwareParser<string[]> {
    protected override parseValue(cleaned: string): Parsed<string[]> {
        return this.ok(
            cleaned
                .split(',')
                .map((item) => item.trim())
                .filter(Boolean),
        );
    }
}

/** A whole number, tolerating thousands separators ("123,456"). Rejects "12abc" rather than truncating. */
export class IntegerParser extends NaAwareParser<number> {
    protected override parseValue(cleaned: string): Parsed<number> {
        const digits = cleaned.replace(/[,\s]/g, '');
        return /^\d+$/.test(digits)
            ? this.ok(Number(digits))
            : this.invalid('expected a whole number');
    }
}

/** Kilometres, with or without a unit: "145,000", "145000 km". */
export class OdometerParser extends IntegerParser {
    protected override parseValue(cleaned: string): Parsed<number> {
        return super.parseValue(
            cleaned.replace(/\s*(?:kms?|kilometres?|kilometers?)$/i, ''),
        );
    }
}

/** yes/no, y/n, true/false, 1/0. */
export class YesNoParser extends NaAwareParser<boolean> {
    private static readonly TRUE_VALUES = ['yes', 'y', 'true', '1'];
    private static readonly FALSE_VALUES = ['no', 'n', 'false', '0'];

    protected override parseValue(cleaned: string): Parsed<boolean> {
        const value = cleaned.toLowerCase();
        if (YesNoParser.TRUE_VALUES.includes(value)) return this.ok(true);
        if (YesNoParser.FALSE_VALUES.includes(value)) return this.ok(false);
        return this.invalid('expected yes/no');
    }
}

/** DD/MM/YYYY to a UTC-midnight Date. Rejects impossible dates such as 31/02/2024. */
export class DayMonthYearParser extends NaAwareParser<Date> {
    protected override parseValue(cleaned: string): Parsed<Date> {
        const match = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(cleaned);
        if (!match) return this.invalid('expected DD/MM/YYYY');

        const [day, month, year] = match.slice(1).map(Number) as [
            number,
            number,
            number,
        ];
        const date = new Date(Date.UTC(year, month - 1, day));
        const roundTrips =
            date.getUTCFullYear() === year &&
            date.getUTCMonth() === month - 1 &&
            date.getUTCDate() === day;
        return roundTrips
            ? this.ok(date)
            : this.invalid('not a real calendar date');
    }
}

/** A VIN or chassis number, as a {@link VinNumber}. */
export class VinNumberParser extends NaAwareParser<VinNumber> {
    protected override parseValue(cleaned: string): Parsed<VinNumber> {
        const vin = VinNumber.parse(cleaned);
        return vin
            ? this.ok(vin)
            : this.invalid('too short to be a VIN or chassis number');
    }
}

/** Engine capacity, always reported in cc. */
export class CapacityParser extends NaAwareParser<number> {
    private static readonly PATTERN =
        /^(\d+(?:[.,]\d+)?)\s*(cc|l|ltr|litres?|liters?)?$/i;
    private static readonly MAX_CC = 10_000;
    private static readonly MAX_UNITLESS_LITRES = 12;

    /**
     * Converts text such as "2.0L", "1998cc" or "1998" to cc. An explicit unit always wins;
     * a bare number of 12 or less is read as litres.
     *
     * @param requireUnit set when scanning free text, where a bare number could mean anything
     *                    (cylinders, valves...) and must not be guessed at.
     * @returns cc, or null if the text isn't a plausible capacity.
     */
    toCc(text: string, requireUnit = false): number | null {
        const match = CapacityParser.PATTERN.exec(text.trim());
        if (!match?.[1]) return null;

        const unit = match[2]?.toLowerCase();
        if (!unit && requireUnit) return null;

        const amount = Number(match[1].replace(',', '.'));
        let cc: number;
        if (unit === 'cc') cc = amount;
        else if (unit) cc = amount * 1000;
        else
            cc =
                amount <= CapacityParser.MAX_UNITLESS_LITRES
                    ? amount * 1000
                    : amount;

        return cc > 0 && cc <= CapacityParser.MAX_CC ? Math.round(cc) : null;
    }

    protected override parseValue(cleaned: string): Parsed<number> {
        const cc = this.toCc(cleaned);
        return cc === null
            ? this.invalid('expected an engine capacity')
            : this.ok(cc);
    }
}
