export type Severity = 'warn' | 'error';

export interface Issue {
    field: string;
    severity: Severity;
    message: string;
    raw?: string;
}
