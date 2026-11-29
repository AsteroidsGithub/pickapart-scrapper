/** Source of the current time. Injected so time-dependent logic is deterministic in tests. */
export interface Clock {
    now(): Date;
}

/** The real clock. */
export class SystemClock implements Clock {
    now(): Date {
        return new Date();
    }
}

/** A clock frozen at one instant. Intended for tests. */
export class FixedClock implements Clock {
    constructor(private readonly instant: Date) {}

    now(): Date {
        return new Date(this.instant);
    }
}
