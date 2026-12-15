import { Issue } from "./issue.js";

/** What a resolver decided: the value, where it came from, and any concerns about it. */
export interface Resolution<T> {
    value: T;
    /** Short label for source, e.g. 'listing', 'vin', 'listing+vin'. */
    source: string;
    issues: Issue[];
}

/**
 * Works out one value that depends on several inputs (e.g. year from the listing and the VIN).
 * Implementations are pure: same input, same output, no I/O.
 */
export interface Resolver<I, O> {
    resolve(input: I): Resolution<O>;
}
