import type { Drivetrain } from '../domain/vehicle.js';
import { Field } from '../parsing/field.js';
import { TextParser } from '../parsing/field-parsers.js';
import type { ParseSession } from '../parsing/parse-session.js';

/** Reads transmission and drive type. */
export class DrivetrainSection {
    private static readonly transmission = new Field(
        'transmission',
        ['Transmission', 'Trans', 'Gearbox'],
        new TextParser(),
    );
    private static readonly drivetrain = new Field(
        'drivetrain',
        ['Drivetrain', 'Drive Type', 'Drive'],
        new TextParser(),
    );

    parse(session: ParseSession): Drivetrain {
        return {
            transmission: session.read(DrivetrainSection.transmission),
            drivetrain: session.read(DrivetrainSection.drivetrain),
        };
    }
}
