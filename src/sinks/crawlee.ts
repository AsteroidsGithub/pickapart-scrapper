import { Dataset } from 'crawlee';
import { DataSink } from '../common/types/sink.js';
import { ScrapedVehicleRecord } from '../common/types/vehicle.js';

export class CrawleeDatasetSink implements DataSink<ScrapedVehicleRecord> {
    private rejectedDataset?: Dataset;

    async accept(record: ScrapedVehicleRecord): Promise<void> {
        // Saves to storage/datasets/default
        await Dataset.pushData(record);
    }

    async reject(record: ScrapedVehicleRecord): Promise<void> {
        // Lazily creates/opens storage/datasets/rejected
        this.rejectedDataset ??= await Dataset.open('rejected');
        await this.rejectedDataset.pushData(record);
    }
}
