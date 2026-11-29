import { SystemClock, type Clock } from './core/clock.js';
import type { Issue } from './core/issue-log.js';
import type { RawScrapedFields } from './core/types.js';
import { ManufacturerRegistry } from './domain/manufacturer-registry.js';
import type { Vehicle } from './domain/vehicle.js';
import { CapacityParser } from './parsing/field-parsers.js';
import { ParseSession } from './parsing/parse-session.js';
import { CapacityResolver } from './resolution/capacity-resolver.js';
import { EngineIdResolver } from './resolution/engine-id-resolver.js';
import { MakeResolver } from './resolution/make-resolver.js';
import { YearResolver } from './resolution/year-resolver.js';
import { DetailsSection } from './sections/details-section.js';
import { DrivetrainSection } from './sections/drivetrain-section.js';
import { EngineSection } from './sections/engine-section.js';
import { ListingSection } from './sections/listing-section.js';
import { VinSection } from './sections/vin-section.js';

export interface ParseResult {
    vehicle: Vehicle;
    issues: Issue[];
    source: Record<string, string>;
    unmapped: Record<string, string>;
    /** False if any error-level issue was raised (e.g. a missing lot number). */
    usable: boolean;
}

/** The section parsers a {@link VehicleParser} is made of. */
export interface VehicleParserParts {
    listing: ListingSection;
    vin: VinSection;
    details: DetailsSection;
    engine: EngineSection;
    drivetrain: DrivetrainSection;
}

/**
 * Turns raw page fields into a typed Vehicle. It does no parsing itself: it runs each section
 * in dependency order (the VIN first, since details lean on it) and collects the report.
 * To support a new vehicle section, add a section class and one line here.
 */
export class VehicleParser {
    constructor(private readonly parts: VehicleParserParts) {}

    /** Wires the default sections and resolvers. This is the only place that knows how they fit together. */
    static create(clock: Clock = new SystemClock()): VehicleParser {
        const capacityParser = new CapacityParser();
        return new VehicleParser({
            listing: new ListingSection(clock),
            vin: new VinSection(),
            details: new DetailsSection(
                new YearResolver(clock),
                new MakeResolver(ManufacturerRegistry.withDefaults()),
            ),
            engine: new EngineSection(
                new CapacityResolver(capacityParser),
                new EngineIdResolver(),
            ),
            drivetrain: new DrivetrainSection(),
        });
    }

    /** Never throws on bad data: problems come back as `issues` so one bad page can't stop a crawl. */
    parse(raw: RawScrapedFields): ParseResult {
        const session = new ParseSession(raw);

        const { vin, number } = this.parts.vin.parse(session);
        const vehicle: Vehicle = {
            listing: this.parts.listing.parse(session),
            details: this.parts.details.parse(session, number),
            vin,
            engine: this.parts.engine.parse(session),
            drivetrain: this.parts.drivetrain.parse(session),
        };

        const { issues, source, unmapped, hasErrors } = session.report();
        return { vehicle, issues, source, unmapped, usable: !hasErrors };
    }
}
