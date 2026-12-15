import { Field } from '../common/field.js';
import { TextParser, ListParser } from '../common/parser.js';
import { ParseSession } from '../common/session-parser.js';
import { Section } from '../common/types/section.js';
import { EngineCapacityResolver, EngineIdResolver } from './engine.resolver.js';
import { Engine, EngineIdResolved } from './engine.types.js';

export class EngineSection implements Section<Engine> {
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
    private static readonly fuel = new Field(
        'engine.fuel',
        ['Fuel Type', 'Fuel'],
        new TextParser(),
    );

    parse(session: ParseSession): Engine {
        const features: string[] = session.read(EngineSection.features) ?? [];
        const id: EngineIdResolved = session.resolve(
            'engine.id',
            new EngineIdResolver(),
            session.read(EngineSection.number),
        );
        const capacityCc: number | null = session.resolve(
            'engine.capacityCc',
            new EngineCapacityResolver(),
            features,
        );

        return {
            code: id.code,
            serial: id.serial,
            capacityCc: capacityCc,
            fuel: session.read(EngineSection.fuel),
            features,
        };
    }
}
