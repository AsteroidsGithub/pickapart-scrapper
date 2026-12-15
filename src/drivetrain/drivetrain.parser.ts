import { IntegerParser } from '../common/parser.js';
import { Parsed } from '../common/types/parser.js';

export class TransmissionGearsParser extends IntegerParser {
    protected override parseValue(cleaned: string): Parsed<number> {
        const speedMatch = /\b(\d+)\s*-?\s*(?:speeds?|spd|sp)\b/i.exec(cleaned);
        if (speedMatch?.[1]) {
            return super.parseValue(speedMatch[1]);
        }

        return super.parseValue(cleaned.replace(/\s*(?:spd?|sp?)$/i, ''));
    }
}
