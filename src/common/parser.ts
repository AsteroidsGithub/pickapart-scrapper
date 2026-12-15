import { Database } from './db.js';
import { FieldParser, Parsed } from './types/parser.js';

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
    protected abstract parseValue(
        cleaned: string,
        database?: Database,
    ): Parsed<T>;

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

export class BooleanParser extends NaAwareParser<boolean> {
    private static readonly TRUE_VALUES = ['yes', 'y', 'true', '1'];
    private static readonly FALSE_VALUES = ['no', 'n', 'false', '0'];

    protected override parseValue(cleaned: string): Parsed<boolean> {
        const value = cleaned.toLowerCase();
        if (BooleanParser.TRUE_VALUES.includes(value)) return this.ok(true);
        if (BooleanParser.FALSE_VALUES.includes(value)) return this.ok(false);
        return this.invalid('expected yes/no');
    }
}

export class DateParser extends NaAwareParser<Date> {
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
