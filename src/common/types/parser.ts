/** The outcome of parsing one raw string. `missing` (nothing there) is distinct from `invalid` (garbage). */
export type Parsed<T> =
    | { status: 'ok'; value: T }
    | { status: 'missing' }
    | { status: 'invalid'; reason: string };

/** Turns raw page text into a typed value. */
export interface FieldParser<T> {
    parse(raw: string): Parsed<T>;
}
