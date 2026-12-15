import { Field } from '../common/field.js';
import { TextParser } from '../common/parser.js';
import { ParseSession } from '../common/session-parser.js';
import { Section } from '../common/types/section.js';
import { TransmissionGearsParser } from './drivetrain.parser.js';
import { Drivetrain } from './drivetrain.types.js';

export class DrivetrainSection implements Section<Drivetrain> {
    private static readonly setup = new Field(
        'drivetrain.setup',
        ['Drivetrain'],
        new TextParser(),
    );

    private static readonly gears = new Field(
        'drivetrain.gears',
        ['Transmission'],
        new TransmissionGearsParser(),
    );

    parse(session: ParseSession): Drivetrain {
        return {
            setup: session.read(DrivetrainSection.setup),
            gears: session.read(DrivetrainSection.gears),
            type: null,
        };
    }
}
