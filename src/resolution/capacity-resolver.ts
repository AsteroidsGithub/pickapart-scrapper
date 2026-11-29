import { IssueLog } from '../core/issue-log.js';
import type { CapacityParser } from '../parsing/field-parsers.js';
import { ResolverBase, type Resolution } from './resolver.js';

export interface CapacityInput {
    /** Capacity from the dedicated field, in cc. */
    fromField: number | null;
    /** Free-text engine features, which may contain "2.0L". */
    features: readonly string[];
}

/** Decides engine capacity (cc) from the dedicated field and the features list. */
export class CapacityResolver extends ResolverBase<
    CapacityInput,
    number | null
> {
    /** Litres are usually rounded to 0.1 L, so a little disagreement is expected. */
    private static readonly AGREEMENT_TOLERANCE_CC = 50;

    constructor(private readonly parser: CapacityParser) {
        super();
    }

    resolve({ fromField, features }: CapacityInput): Resolution<number | null> {
        const log = new IssueLog();
        const fromFeatures = this.fromFeatures(features);

        if (fromField === null && fromFeatures === null) {
            log.warn('engine.capacityCc', 'No engine capacity found');
            return this.resolved(null, 'none', log);
        }
        if (fromField === null) return this.resolved(fromFeatures, 'features');

        if (
            fromFeatures !== null &&
            Math.abs(fromField - fromFeatures) >
                CapacityResolver.AGREEMENT_TOLERANCE_CC
        ) {
            log.warn(
                'engine.capacityCc',
                `Field says ${fromField}cc, features say ${fromFeatures}cc; using field`,
            );
        }
        return this.resolved(fromField, 'field', log);
    }

    /** Only values with an explicit unit count, so "4" (cylinders) is never read as 4 litres. */
    private fromFeatures(features: readonly string[]): number | null {
        for (const feature of features) {
            const cc = this.parser.toCc(feature, true);
            if (cc !== null) return cc;
        }
        return null;
    }
}
