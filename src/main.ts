import {
    CheerioCrawler,
    createCheerioRouter,
    type CheerioCrawlingContext,
} from 'crawlee';
import { ParseSession } from './common/session-parser.js';
import { DetailsSection } from './details/details.section.js';
import { EngineSection } from './engine/engine.section.js';
import { ListingSection } from './listing/listing.section.js';
import { VinSection } from './vin/vin.section.js';
import { CrawleeDatasetSink } from './sinks/crawlee.js';
import { DataSink } from './common/types/sink.js';
import { Issue } from './common/types/issue.js';
import {
    ParsedVehicleRecord,
    ScrapedVehicleRecord,
    Vehicle,
} from './common/types/vehicle.js';
import { DrivetrainSection } from './drivetrain/drivetrain.section.js';

// Narrowed subset of CheerioCrawlingContext for easier unit testing
export type PageContext = Pick<CheerioCrawlingContext, 'request' | '$' | 'log'>;
export type PageLogger = CheerioCrawlingContext['log'];

export class FieldExtractor {
    extract($: CheerioCrawlingContext['$']): Record<string, string> {
        const rawFields: Record<string, string> = {};

        $('#dimSection li').each((_, el) => {
            const key = $(el).find('strong').first().text().trim();
            const val = $(el)
                .find('span')
                .first()
                .text()
                .replace(/^\s*:\s*/, '')
                .trim();
            if (key && val) rawFields[key] = val;
        });

        return rawFields;
    }
}

export class VehicleParser {
    static create(): VehicleParser {
        return new VehicleParser();
    }

    parse(rawFields: Record<string, string>): ParsedVehicleRecord {
        const session = new ParseSession(rawFields);

        const vehicle: Vehicle = {
            details: new DetailsSection().parse(session),
            listing: new ListingSection().parse(session),
            vin: new VinSection().parse(session),
            engine: new EngineSection().parse(session),
            drivetrain: new DrivetrainSection().parse(session),
        };
        const report = session.report();

        return {
            vehicle: vehicle,
            issues: report.issues,
            source: report.inferredValueSource,
            unmapped: report.unmappedFields,
        };
    }
}

export class VehiclePageHandler {
    constructor(
        private readonly extractor: FieldExtractor,
        private readonly parser: VehicleParser,
        private readonly sink: DataSink<ScrapedVehicleRecord>,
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

        this.sink.accept(record).catch((err) => {
            log.error(
                `Failed to write record for ${request.url}: ${err.message}`,
            );
        });

        log.info('Scraping completed for ' + request.url);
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
        { vehicle, issues, source, unmapped }: ParsedVehicleRecord,
    ): ScrapedVehicleRecord {
        return {
            url,
            scrapedAt: new Date(Date.now()).toISOString(),
            vehicle,
            issues,
            source,
            unmapped,
        };
    }
}

const router = createCheerioRouter();
const vehicleHandler = VehiclePageHandler.create();

router.addHandler('VEHICLE_DETAIL', async (context) => {
    await vehicleHandler.handle(context);
});

router.addDefaultHandler(async ({ enqueueLinks, log }) => {
    log.info('Scanning listing page for vehicle links...');
    await enqueueLinks({
        selector: 'a.vehicle-listing-link', // Update selector for your target site
        label: 'VEHICLE_DETAIL',
    });
});

const crawler = new CheerioCrawler({
    requestHandler: router,
    maxConcurrency: 5,
    maxRequestRetries: 2,
});

await crawler.run([
    {
        url: 'https://home.pickapart.co.nz/PickAPart/ProductNewDetailsNew?Aid=301105',
        label: 'VEHICLE_DETAIL',
    },
    {
        url: 'https://home.pickapart.co.nz/PickAPart/ProductNewDetailsNew?Aid=301061',
        label: 'VEHICLE_DETAIL',
    },
]);
