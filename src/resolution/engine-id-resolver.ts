import { IssueLog } from '../core/issue-log.js';
import { ResolverBase, type Resolution } from './resolver.js';

export interface EngineId {
    code: string | null;
    serial: string | null;
}

/**
 * Splits an engine number such as "1NZ-FE 1234567" into code and serial.
 * Assumes the serial is the trailing run of 5+ digits and that the code contains a letter.
 */
export class EngineIdResolver extends ResolverBase<string | null, EngineId> {
    private static readonly PATTERN =
        /^(.*?)(?:([\s,-]+)|(?<=[a-zA-Z])(?=\d+$))([a-zA-Z0-9]{5,})$/;

    resolve(raw: string | null): Resolution<EngineId> {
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
