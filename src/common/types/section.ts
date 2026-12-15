import { ParseSession } from "../session-parser.js";

export interface Section <T> {
    parse(session: ParseSession): T;
}