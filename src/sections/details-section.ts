import type { VehicleDetails } from '../domain/vehicle.js';
import type { VinNumber } from '../domain/vin-number.js';
import { Field } from '../parsing/field.js';
import {
    IntegerParser,
    OdometerParser,
    TextParser,
} from '../parsing/field-parsers.js';
import type { ParseSession } from '../parsing/parse-session.js';
import type { MakeInput } from '../resolution/make-resolver.js';
import type { Resolver } from '../resolution/resolver.js';
import type { YearInput } from '../resolution/year-resolver.js';

/** Reads make, model, year and odometer. Make and year may be filled or corrected from the VIN. */
export class DetailsSection {
    private static readonly make = new Field(
        'make',
        ['Make', 'Manufacturer'],
        new TextParser(),
    );
    private static readonly model = new Field(
        'model',
        ['Model'],
        new TextParser(),
    );
    private static readonly year = new Field(
        'year',
        ['Year', 'Build Year'],
        new IntegerParser(),
    );
    private static readonly odometer = new Field(
        'odometer',
        ['Odometer', 'Kms', 'Mileage'],
        new OdometerParser(),
    );

    constructor(
        private readonly yearResolver: Resolver<YearInput, number | null>,
        private readonly makeResolver: Resolver<MakeInput, string | null>,
    ) {}

    /** @param vin the VIN read by {@link VinSection}, used for inference. */
    parse(session: ParseSession, vin: VinNumber | null): VehicleDetails {
        return {
            make: session.resolve('make', this.makeResolver, {
                listed: session.read(DetailsSection.make),
                vin,
            }),
            model: session.read(DetailsSection.model),
            year: session.resolve('year', this.yearResolver, {
                listed: session.read(DetailsSection.year),
                vin,
            }),
            odometerKm: session.read(DetailsSection.odometer),
        };
    }
}
