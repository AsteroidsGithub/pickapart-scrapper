import type { Clock } from '../core/clock.js';
import type { VehicleListing } from '../domain/vehicle.js';
import { Field } from '../parsing/field.js';
import {
    DayMonthYearParser,
    IntegerParser,
    YesNoParser,
} from '../parsing/field-parsers.js';
import type { ParseSession } from '../parsing/parse-session.js';

/** Reads the listing block: lot, reference, keys and stock dates. */
export class ListingSection {
    private static readonly lotNumber = new Field(
        'lotNumber',
        ['Lot No', 'Lot Number', 'Stock No'],
        new IntegerParser(),
        { required: true },
    );
    private static readonly vehicleRef = new Field(
        'vehicleRef',
        ['Vehicle Ref', 'Ref', 'ID'],
        new IntegerParser(),
    );
    private static readonly keysAvailable = new Field(
        'keysAvailable',
        ['Keys Available', 'Keys'],
        new YesNoParser(),
    );
    private static readonly dateInStock = new Field(
        'dateInStock',
        ['Date In Stock', 'Arrival Date'],
        new DayMonthYearParser(),
    );
    private static readonly dateOutStock = new Field(
        'dateOutStock',
        ['Date Out Stock', 'Sold Date'],
        new DayMonthYearParser(),
    );

    constructor(private readonly clock: Clock) {}

    /** The lot number is required; everything else may be null. */
    parse(session: ParseSession): VehicleListing {
        return {
            lotNumber: session.read(ListingSection.lotNumber),
            vehicleRef: session.read(ListingSection.vehicleRef),
            keysAvailable: session.read(ListingSection.keysAvailable),
            dateInStock: session.read(ListingSection.dateInStock),
            dateOutStock: session.read(ListingSection.dateOutStock),
            lastUpdated: this.clock.now(),
        };
    }
}
