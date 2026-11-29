import { IssueLog, type Issue } from '../core/issue-log.js';
import type { RawScrapedFields } from '../core/types.js';
import type { Resolver } from '../resolution/resolver.js';
import type { Field } from './field.js';

/** Everything learned about a page besides the values themselves. */
export interface SessionReport {
    issues: Issue[];
    /** Where inferred or cross-checked values came from, e.g. { year: 'vin' }. */
    source: Record<string, string>;
    /** Page labels that no field consumed. Handy for spotting new fields on a site. */
    unmapped: Record<string, string>;
    hasErrors: boolean;
}

/**
 * One page's worth of parsing state. Sections read typed values from it and hand multi-input
 * decisions to resolvers through it, so issue and source bookkeeping happens in one place.
 */
export class ParseSession {
    private readonly log = new IssueLog();
    private readonly source: Record<string, string> = {};
    private readonly available = new Map<
        string,
        { label: string; value: string }
    >();
    private readonly consumed = new Set<string>();

    constructor(raw: RawScrapedFields) {
        for (const [label, value] of Object.entries(raw)) {
            const key = ParseSession.keyOf(label);
            if (!this.available.has(key))
                this.available.set(key, { label, value }); // first wins
        }
    }

    /**
     * Reads a field by trying its labels in order and returning the first that parses.
     * Records an issue for invalid values, and an error if a required field is missing.
     *
     * @returns the parsed value, or null if absent or invalid.
     */
    read<T>(field: Field<T>): T | null {
        let firstInvalid: { raw: string; reason: string } | undefined;

        for (const label of field.labels) {
            const key = ParseSession.keyOf(label);
            const entry = this.available.get(key);
            if (!entry) continue;

            this.consumed.add(key);
            const parsed = field.parser.parse(entry.value);
            if (parsed.status === 'ok') return parsed.value;
            if (parsed.status === 'invalid')
                firstInvalid ??= { raw: entry.value, reason: parsed.reason };
        }

        this.reportUnread(field, firstInvalid);
        return null;
    }

    /**
     * Runs a resolver, recording its source and issues.
     *
     * @param name how to refer to the result in source and issues, e.g. 'year'
     * @returns the resolved value.
     */
    resolve<I, O>(name: string, resolver: Resolver<I, O>, input: I): O {
        const resolution = resolver.resolve(input);
        this.source[name] = resolution.source;
        this.log.addAll(resolution.issues);
        return resolution.value;
    }

    /** A snapshot of issues, source and unmapped labels so far. */
    report(): SessionReport {
        return {
            issues: this.log.toArray(),
            source: { ...this.source },
            unmapped: this.unmappedLabels(),
            hasErrors: this.log.hasErrors,
        };
    }

    private reportUnread<T>(
        field: Field<T>,
        invalid: { raw: string; reason: string } | undefined,
    ): void {
        if (invalid) {
            const record = field.required
                ? this.log.error.bind(this.log)
                : this.log.warn.bind(this.log);
            record(field.name, invalid.reason, invalid.raw);
        } else if (field.required) {
            this.log.error(
                field.name,
                `Missing required field (tried: ${field.labels.join(', ')})`,
            );
        }
    }

    private unmappedLabels(): Record<string, string> {
        const unmapped: Record<string, string> = {};
        for (const [key, { label, value }] of this.available) {
            if (!this.consumed.has(key)) unmapped[label] = value;
        }
        return unmapped;
    }

    /** 'Lot No', 'LotNo' and 'lot no.' are the same label. */
    private static keyOf(label: string): string {
        return label.toLowerCase().replace(/[^a-z0-9]/g, '');
    }
}
