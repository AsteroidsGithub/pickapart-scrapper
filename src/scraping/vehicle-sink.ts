import { Dataset } from 'crawlee';
import type { Issue } from '../core/issue-log.js';
import type { Vehicle } from '../domain/vehicle.js';

/** What gets stored for each scraped page. */
export interface ScrapedVehicleRecord extends Vehicle {
    url: string;
    scrapedAt: Date;
    issues: Issue[];
    source: Record<string, string>;
    unmapped: Record<string, string>;
}

/** Where finished records go. Swap the implementation to change storage without touching parsing. */
export interface VehicleSink {
    /** Stores a usable record. */
    accept(record: ScrapedVehicleRecord): Promise<void>;
    /** Stores a record that failed validation, for later inspection. */
    reject(record: ScrapedVehicleRecord): Promise<void>;
}

/** Stores records in Crawlee datasets: the default dataset for good ones, a named one for rejects. */
export class CrawleeDatasetSink implements VehicleSink {
    constructor(private readonly rejectedDatasetName = 'rejected') {}

    async accept(record: ScrapedVehicleRecord): Promise<void> {
        await (await Dataset.open()).pushData(record);
    }

    async reject(record: ScrapedVehicleRecord): Promise<void> {
        await (await Dataset.open(this.rejectedDatasetName)).pushData(record);
    }
}
