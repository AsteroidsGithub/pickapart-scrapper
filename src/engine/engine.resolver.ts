import { IssueLog } from '../common/issue.js';
import { ResolverBase } from '../common/resolver.js';
import { Resolution } from '../common/types/resolver.js';
import { EngineIdResolved } from './engine.types.js';

export class EngineCapacityResolver extends ResolverBase<
    string[] | null,
    number | null
> {
    private static readonly NON_ENGINE_CONTEXT =
        /\b(fuel|tank|boot|cargo|luggage|storage|adblue|washer)\b/i;

    resolve(capacity: string[] | null): Resolution<number | null> {
        const log = new IssueLog();

        if (!capacity || capacity.length === 0) {
            log.warn('engine.capacityCc', 'No engine capacity found');
            return this.resolved(null, 'none', log);
        }

        const ccValues: number[] = [];

        for (const feature of capacity) {
            const extracted = this.extractCcFromFeature(feature);
            if (extracted !== null) {
                ccValues.push(extracted);
            }
        }

        if (ccValues.length === 0) {
            log.warn(
                'engine.capacityCc',
                'No engine capacity found in features',
            );
            return this.resolved(null, 'none', log);
        }

        const mostCommonCc = this.findMode(ccValues);
        return this.resolved(mostCommonCc, 'features', log);
    }

    private extractCcFromFeature(feature: string): number | null {
        if (EngineCapacityResolver.NON_ENGINE_CONTEXT.test(feature)) {
            return null;
        }

        // 1. Prefer exact cc/cm3 measurements if present (e.g., "2.0L (1998cc)" -> 1998)
        for (const match of feature.matchAll(
            /\b(\d{1,3}(?:,\d{3})*|\d+)(?:\.\d+)?\s*(?:cc|cm3|cm³)\b/gi,
        )) {
            const raw = match[1];
            if (raw !== undefined) {
                const cc = Math.round(parseFloat(raw.replace(/,/g, '')));
                if (this.isValidEngineCc(cc)) {
                    return cc;
                }
            }
        }

        // 2. Fallback to Litres (e.g., "2.0L", "1.6 litre")
        for (const match of feature.matchAll(
            /\b(\d+(?:\.\d+)?)\s*(?:L|litres?|liters?)\b/gi,
        )) {
            const raw = match[1];
            if (raw !== undefined) {
                const cc = Math.round(parseFloat(raw) * 1000);
                if (this.isValidEngineCc(cc)) {
                    return cc;
                }
            }
        }

        return null;
    }

    private findMode(values: number[]): number {
        const counts = new Map<number, number>();
        let mostCommon = values[0]!;
        let maxCount = 0;

        for (const val of values) {
            const count = (counts.get(val) ?? 0) + 1;
            counts.set(val, count);

            if (count > maxCount) {
                maxCount = count;
                mostCommon = val;
            }
        }

        return mostCommon;
    }

    private isValidEngineCc(cc: number): boolean {
        return cc >= 50 && cc <= 10000;
    }
}

export class EngineIdResolver extends ResolverBase<
    string | null,
    EngineIdResolved
> {
    private static readonly PATTERN =
        /^(.*?)(?:([\s,-]+)|(?<=[a-zA-Z])(?=\d+$))([a-zA-Z0-9]{5,})$/;

    resolve(raw: string | null): Resolution<EngineIdResolved> {
        if (!raw) return this.resolved({ code: null, serial: null }, 'none');

        const text = raw.trim().toUpperCase();
        const match = EngineIdResolver.PATTERN.exec(text);
        const code = match?.[1];

        const log = new IssueLog();

        // Requiring a letter stops "1234567" being split into code "1" and serial "234567".
        if (!match || !code || !/[A-Z]/.test(code)) {
            log.warn(
                'engine.number',
                `Couldn't split "${raw}" into code and serial`,
            );
            return this.resolved({ code: text, serial: null }, 'raw', log);
        }

        if (!match[2]) {
            log.warn(
                'engine.number',
                `No separator in "${raw}"; the code/serial split is a guess`,
            );
        }

        return this.resolved(
            { code, serial: match[3] ?? null },
            'pattern',
            log,
        );
    }
}
