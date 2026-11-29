import type { Clock } from '../core/clock.js';
import { IssueLog } from '../core/issue-log.js';
import type { VinNumber } from '../domain/vin-number.js';
import { ResolverBase, type Resolution } from './resolver.js';

export interface YearInput {
    /** The year as listed on the page. */
    listed: number | null;
    vin: VinNumber | null;
}

/**
 * Decides a vehicle's year from the listing and the VIN's year code.
 *
 * - Agreement (within a year) keeps the listing.
 * - A missing listing is filled from the VIN.
 * - A disagreement is resolved in favour of the VIN only when its check digit passes;
 *   otherwise the listing is kept and a warning is raised.
 */
export class YearResolver extends ResolverBase<YearInput, number | null> {
    private static readonly EARLIEST_PLAUSIBLE_YEAR = 1950;
    /** VINs encode the model year; yards often list the build year, which can differ by one. */
    private static readonly MODEL_BUILD_YEAR_SKEW = 1;

    constructor(private readonly clock: Clock) {
        super();
    }

    resolve({ listed, vin }: YearInput): Resolution<number | null> {
        const log = new IssueLog();
        const latestYear = this.clock.now().getUTCFullYear() + 1;
        const listedYear = this.plausibleOrNull(listed, latestYear, log);
        const candidates = vin?.modelYearCandidates(latestYear) ?? [];

        if (!vin || candidates.length === 0)
            return this.fromListingOnly(listedYear, log);
        if (listedYear === null) return this.fromVinOnly(vin, candidates, log);
        if (this.agrees(listedYear, candidates))
            return this.resolved(listedYear, 'listing+vin', log);
        return this.reconcile(listedYear, vin, candidates, log);
    }

    /** Drops a listed year that is outside the plausible range. */
    private plausibleOrNull(
        listed: number | null,
        latestYear: number,
        log: IssueLog,
    ): number | null {
        if (listed === null) return null;
        if (
            listed >= YearResolver.EARLIEST_PLAUSIBLE_YEAR &&
            listed <= latestYear
        )
            return listed;
        log.warn(
            'year',
            `Listed year ${listed} is outside ${YearResolver.EARLIEST_PLAUSIBLE_YEAR}-${latestYear}`,
        );
        return null;
    }

    private agrees(listed: number, candidates: readonly number[]): boolean {
        return candidates.some(
            (c) => Math.abs(c - listed) <= YearResolver.MODEL_BUILD_YEAR_SKEW,
        );
    }

    /** No usable VIN year code, so the listing is all there is. */
    private fromListingOnly(
        listed: number | null,
        log: IssueLog,
    ): Resolution<number | null> {
        if (listed === null)
            log.warn('year', 'No usable year in listing or VIN');
        return this.resolved(listed, listed === null ? 'none' : 'listing', log);
    }

    /** No listed year, so infer from the VIN, warning if the VIN can't be verified. */
    private fromVinOnly(
        vin: VinNumber,
        candidates: readonly number[],
        log: IssueLog,
    ): Resolution<number | null> {
        const trusted = vin.hasValidCheckDigit();
        if (!trusted)
            log.warn(
                'year',
                'Year inferred from a VIN that failed its check digit',
            );
        return this.resolved(
            vin.likeliestYear(candidates),
            trusted ? 'vin' : 'vin-unverified',
            log,
        );
    }

    /** Listing and VIN disagree. */
    private reconcile(
        listed: number,
        vin: VinNumber,
        candidates: readonly number[],
        log: IssueLog,
    ): Resolution<number | null> {
        const options = candidates.join('/');
        if (!vin.hasValidCheckDigit()) {
            log.warn(
                'year',
                `VIN suggests ${options} but listing says ${listed}; VIN is unverified so keeping the listing`,
            );
            return this.resolved(listed, 'listing', log);
        }
        const closest = candidates.reduce((a, b) =>
            Math.abs(b - listed) < Math.abs(a - listed) ? b : a,
        );
        log.warn(
            'year',
            `Listed ${listed} disagrees with VIN (${options}); using ${closest}`,
        );
        return this.resolved(closest, 'vin', log);
    }
}
