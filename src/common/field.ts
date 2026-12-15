import { FieldParser } from "./types/parser.js";

export class Field<T> {
    readonly required: boolean;

    /**
     * @param name   used in issues and source, e.g. 'lotNumber'
     * @param labels page labels to try in order; matching ignores case, spaces and punctuation
     */
    constructor(
        readonly name: string,
        readonly labels: readonly string[],
        readonly parser: FieldParser<T>,
        options: { required?: boolean } = {},
    ) {
        this.required = options.required ?? false;
    }
}
