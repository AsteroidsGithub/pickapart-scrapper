/** The outcome of parsing one raw string. `missing` (nothing there) is distinct from `invalid` (garbage). */
export type Parsed<T> =
    | { status: 'ok'; value: T }
    | { status: 'missing' }
    | { status: 'invalid'; reason: string };

/** Turns raw page text into a typed value. */
export interface FieldParser<T> {
    parse(raw: string): Parsed<T>;
}

/**
 * Declares one field: what to call it, which page labels it may appear under, and how to parse it.
 * Supporting a new site's wording means adding an alias to `labels`; nothing else changes.
 */
export class Field<T> {
    readonly required: boolean;

    /**
     * @param name   used in issues and source, e.g. 'lotNumber'
     * @param labels page labels to try in order; matching ignores case, spaces and punctuation
     */
    constructor(
        readonly name: string,
        readonly labels: readonly string[],
        readonly parser: FieldParser<T>,
        options: { required?: boolean } = {},
    ) {
        this.required = options.required ?? false;
    }
}
