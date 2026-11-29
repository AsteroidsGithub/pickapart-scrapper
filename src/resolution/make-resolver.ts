import { IssueLog } from '../core/issue-log.js';
import type { ManufacturerRegistry } from '../domain/manufacturer-registry.js';
import type { VinNumber } from '../domain/vin-number.js';
import { ResolverBase, type Resolution } from './resolver.js';

export interface MakeInput {
    listed: string | null;
    vin: VinNumber | null;
}

/**
 * Uses the listed make, falling back to the VIN's manufacturer code only when it is missing.
 * Badge differences (Holden/Opel, Lexus/Toyota) are normal, so disagreements are not flagged.
 */
export class MakeResolver extends ResolverBase<MakeInput, string | null> {
    constructor(private readonly registry: ManufacturerRegistry) {
        super();
    }

    resolve({ listed, vin }: MakeInput): Resolution<string | null> {
        const log = new IssueLog();
        const inferred = vin ? this.registry.lookup(vin) : null;

        if (listed && inferred && listed !== inferred) {
            log.warn(
                'details.make',
                `Listed make "${listed}" disagrees with VIN-inferred "${inferred}"`,
            );

            return this.resolved(listed, 'listing');
        }

        return this.resolved(inferred, inferred ? 'vin' : 'none');
    }
}
