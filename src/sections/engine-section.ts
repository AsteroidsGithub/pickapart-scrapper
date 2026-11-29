import type { Engine } from '../domain/vehicle.js';
import { Field } from '../parsing/field.js';
import {
    CapacityParser,
    ListParser,
    TextParser,
} from '../parsing/field-parsers.js';
import type { ParseSession } from '../parsing/parse-session.js';
import type { CapacityInput } from '../resolution/capacity-resolver.js';
import type { EngineId } from '../resolution/engine-id-resolver.js';
import type { Resolver } from '../resolution/resolver.js';

/** Reads engine number, capacity, fuel and feature list. */
export class EngineSection {
    private static readonly number = new Field(
        'engine.number',
        ['EngineNumber', 'Engine No', 'Engine Code'],
        new TextParser(),
    );
    private static readonly features = new Field(
        'engine.features',
        ['Engine', 'Engine Features', 'Features'],
        new ListParser(),
    );
    private static readonly capacity = new Field(
        'engine.capacity',
        ['EngineCapacity', 'Capacity', 'CC'],
        new CapacityParser(),
    );
    private static readonly fuel = new Field(
        'engine.fuel',
        ['Fuel Type', 'Fuel'],
        new TextParser(),
    );

    constructor(
        private readonly capacityResolver: Resolver<
            CapacityInput,
            number | null
        >,
        private readonly idResolver: Resolver<string | null, EngineId>,
    ) {}

    parse(session: ParseSession): Engine {
        const features = session.read(EngineSection.features) ?? [];
        const id = session.resolve(
            'engine.id',
            this.idResolver,
            session.read(EngineSection.number),
        );
        const capacityCc = session.resolve(
            'engine.capacityCc',
            this.capacityResolver,
            {
                fromField: session.read(EngineSection.capacity),
                features,
            },
        );

        return {
            code: id.code,
            serial: id.serial,
            capacityCc,
            fuel: session.read(EngineSection.fuel),
            features,
        };
    }
}
