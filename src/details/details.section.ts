import { Field } from '../common/field.js';
import { IntegerParser, TextParser } from '../common/parser.js';
import { ParseSession } from '../common/session-parser.js';
import { Section } from '../common/types/section.js';
import { OdometerParser } from './details.parser.js';
import { VehicleDetails } from './details.types.js';

export class DetailsSection implements Section<VehicleDetails> {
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
        ['Odometer', 'Mileage', 'Kms'],
        new OdometerParser(),
    );

    parse(session: ParseSession): VehicleDetails {
        return {
            make: session.read(DetailsSection.make),
            model: session.read(DetailsSection.model),
            year: session.read(DetailsSection.year),
            odometerKm: session.read(DetailsSection.odometer),
        };
    }
}
