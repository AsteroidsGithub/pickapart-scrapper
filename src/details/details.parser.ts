import { IntegerParser } from '../common/parser.js';
import { Parsed } from '../common/types/parser.js';

export class OdometerParser extends IntegerParser {
    protected override parseValue(cleaned: string): Parsed<number> {
        return super.parseValue(
            cleaned.replace(/\s*(?:kms?|kilometres?|kilometers?)$/i, ''),
        );
    }
}
