export type Severity = 'warn' | 'error';

/** Something worth a human's attention. An `error` means the record is unusable. */
export interface Issue {
    field: string;
    severity: Severity;
    message: string;
    /** The offending raw text, when there is one. */
    raw?: string;
}

/** Collects issues while a record is being parsed. */
export class IssueLog {
    private readonly entries: Issue[] = [];

    /** Records a non-fatal concern. */
    warn(field: string, message: string, raw?: string): this {
        return this.add('warn', field, message, raw);
    }

    /** Records a problem that makes the record unusable. */
    error(field: string, message: string, raw?: string): this {
        return this.add('error', field, message, raw);
    }

    /** Appends issues produced elsewhere (e.g. by a resolver). */
    addAll(issues: readonly Issue[]): this {
        this.entries.push(...issues);
        return this;
    }

    /** True if any recorded issue is an error. */
    get hasErrors(): boolean {
        return this.entries.some((i) => i.severity === 'error');
    }

    /** A copy of everything recorded so far. */
    toArray(): Issue[] {
        return [...this.entries];
    }

    private add(severity: Severity, field: string, message: string, raw?: string): this {
        this.entries.push(raw === undefined ? { field, severity, message } : { field, severity, message, raw });
        return this;
    }
}
