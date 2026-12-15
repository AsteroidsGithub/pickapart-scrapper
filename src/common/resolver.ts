import { IssueLog } from './issue.js';
import { Resolution, Resolver } from './types/resolver.js';

/** Shared plumbing for resolvers. */
export abstract class ResolverBase<input, output> implements Resolver<
    input,
    output
> {
    abstract resolve(input: input): Resolution<output>;

    /** Builds a {@link Resolution}, snapshotting `log` if one was used. */
    protected resolved(
        value: output,
        source: string,
        log?: IssueLog,
    ): Resolution<output> {
        return { value, source, issues: log?.toArray() ?? [] };
    }
}
