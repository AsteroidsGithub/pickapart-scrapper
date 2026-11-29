import type { CheerioAPI } from 'crawlee';
import type { Issue } from '../core/issue-log.js';
import { VehicleParser, type ParseResult } from '../vehicle-parser.js';
import { FieldExtractor } from './field-extractor.js';
import {
    CrawleeDatasetSink,
    type ScrapedVehicleRecord,
    type VehicleSink,
} from './vehicle-sink.js';

/** The slice of Crawlee's logger the handler uses. */
export interface PageLogger {
    info(message: string): void;
    warning(message: string): void;
    error(message: string): void;
}

/** The slice of Crawlee's request context the handler uses, so tests don't need a crawler. */
export interface PageContext {
    request: { url: string; loadedUrl?: string };
    $: CheerioAPI;
    log: PageLogger;
}

/** Handles one vehicle page: extract fields, parse, report problems, store the result. */
export class VehiclePageHandler {
    constructor(
        private readonly extractor: FieldExtractor,
        private readonly parser: VehicleParser,
        private readonly sink: VehicleSink,
    ) {}

    /** Wires the production dependencies. */
    static create(): VehiclePageHandler {
        return new VehiclePageHandler(
            new FieldExtractor(),
            VehicleParser.create(),
            new CrawleeDatasetSink(),
        );
    }

    /**
     * Parse failures are stored in the rejected sink rather than thrown: the page won't change on
     * retry, so throwing would only burn Crawlee's retry budget.
     */
    async handle({ request, $, log }: PageContext): Promise<void> {
        const result = this.parser.parse(this.extractor.extract($));
        this.logIssues(request.url, result.issues, log);

        const record = this.toRecord(request.loadedUrl ?? request.url, result);
        await (result.usable
            ? this.sink.accept(record)
            : this.sink.reject(record));

        log.info(this.summarise(result));
    }

    private logIssues(
        url: string,
        issues: readonly Issue[],
        log: PageLogger,
    ): void {
        for (const issue of issues) {
            const raw = issue.raw === undefined ? '' : ` (raw: "${issue.raw}")`;
            const line = `${url} [${issue.field}] ${issue.message}${raw}`;
            if (issue.severity === 'error') log.error(line);
            else log.warning(line);
        }
    }

    private toRecord(
        url: string,
        { vehicle, issues, source, unmapped }: ParseResult,
    ): ScrapedVehicleRecord {
        return {
            url,
            scrapedAt: vehicle.listing.lastUpdated,
            ...vehicle,
            issues,
            source,
            unmapped,
        };
    }

    private summarise({ vehicle, usable }: ParseResult): string {
        const { lotNumber } = vehicle.listing;
        const { year, make, model } = vehicle.details;
        return `${usable ? 'Saved' : 'Rejected'} lot ${lotNumber ?? '?'} (${year ?? '?'} ${make ?? '?'} ${model ?? '?'})`;
    }
}
