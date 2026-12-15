export interface Engine {
    code: string | null;
    serial: string | null;
    capacityCc: number | null;
    fuel: string | null;
    features: string[];
}

export interface EngineIdResolved {
    code: string | null;
    serial: string | null;
}
