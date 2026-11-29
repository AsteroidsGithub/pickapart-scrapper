import { IssueLog, type Issue } from '../core/issue-log.js';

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

/** Shared plumbing for resolvers. */
export abstract class ResolverBase<I, O> implements Resolver<I, O> {
    abstract resolve(input: I): Resolution<O>;

    /** Builds a {@link Resolution}, snapshotting `log` if one was used. */
    protected resolved(
        value: O,
        source: string,
        log?: IssueLog,
    ): Resolution<O> {
        return { value, source, issues: log?.toArray() ?? [] };
    }
}
