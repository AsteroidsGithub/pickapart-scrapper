import { Field } from '../common/field.js';
import { BooleanParser, DateParser, IntegerParser } from '../common/parser.js';
import { ParseSession } from '../common/session-parser.js';
import { Section } from '../common/types/section.js';
import { VehicleListing } from './listing.types.js';

export class ListingSection implements Section<VehicleListing> {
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
        new BooleanParser(),
    );
    private static readonly dateInStock = new Field(
        'dateInStock',
        ['Date In Stock', 'Arrival Date'],
        new DateParser(),
    );
    private static readonly dateOutStock = new Field(
        'dateOutStock',
        ['Date Out Stock', 'Sold Date'],
        new DateParser(),
    );

    parse(session: ParseSession): VehicleListing {
        return {
            lotNumber: session.read(ListingSection.lotNumber),
            vehicleRef: session.read(ListingSection.vehicleRef),
            keysAvailable: session.read(ListingSection.keysAvailable),
            dateInStock: session.read(ListingSection.dateInStock),
            dateOutStock: session.read(ListingSection.dateOutStock),
            lastUpdated: new Date(Date.now()),
        };
    }
}
