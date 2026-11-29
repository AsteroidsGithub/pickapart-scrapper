/**
 * A normalised VIN or chassis number. Owns everything that can be known from the string itself:
 * format, check digit and the model-year code. Immutable.
 */
export class VinNumber {
    private static readonly MIN_LENGTH = 5;
    private static readonly STANDARD_FORMAT = /^[A-HJ-NPR-Z0-9]{17}$/; // ISO 3779: no I, O or Q
    /** NZ compliance VINs are assigned at import, so their year code is not the build year. */
    private static readonly NZ_ASSIGNED_PREFIX = '7A8';

    /** Position 10 cycles every 30 years from A = 1980 (then 2010). No I, O, Q, U, Z or 0. */
    private static readonly YEAR_CODES = 'ABCDEFGHJKLMNPRSTVWXY123456789';
    private static readonly YEAR_CYCLE_STARTS = [1980, 2010] as const;
    private static readonly YEAR_CODE_INDEX = 9;
    private static readonly CYCLE_HINT_INDEX = 6;
    private static readonly CHECK_DIGIT_INDEX = 8;

    private static readonly TRANSLITERATION: Readonly<Record<string, number>> =
        {
            A: 1,
            B: 2,
            C: 3,
            D: 4,
            E: 5,
            F: 6,
            G: 7,
            H: 8,
            J: 1,
            K: 2,
            L: 3,
            M: 4,
            N: 5,
            P: 7,
            R: 9,
            S: 2,
            T: 3,
            U: 4,
            V: 5,
            W: 6,
            X: 7,
            Y: 8,
            Z: 9,
        };
    private static readonly CHECK_WEIGHTS = [
        8, 7, 6, 5, 4, 3, 2, 10, 0, 9, 8, 7, 6, 5, 4, 3, 2,
    ];

    private constructor(readonly value: string) {}

    /**
     * Uppercases and strips separators.
     * @returns null if too short to be a VIN or chassis number.
     */
    static parse(raw: string): VinNumber | null {
        const normalised = raw.toUpperCase().replace(/[^A-Z0-9]/g, '');
        return normalised.length >= VinNumber.MIN_LENGTH
            ? new VinNumber(normalised)
            : null;
    }

    /** True for a 17-character ISO 3779 VIN. */
    get isStandard(): boolean {
        return VinNumber.STANDARD_FORMAT.test(this.value);
    }

    /** True for NZ-assigned VINs, whose year code and make can't be trusted. */
    get isNzAssigned(): boolean {
        return this.value.startsWith(VinNumber.NZ_ASSIGNED_PREFIX);
    }

    /** The first `length` characters (3 = World Manufacturer Identifier). */
    prefix(length: number): string {
        return this.value.slice(0, length);
    }

    /**
     * Validates the North American check digit. Passing is strong evidence the VIN is genuine;
     * failing is normal for many non-NA vehicles.
     */
    hasValidCheckDigit(): boolean {
        if (!this.isStandard) return false;
        const sum = [...this.value].reduce(
            (total, ch, i) =>
                total +
                (VinNumber.TRANSLITERATION[ch] ?? Number(ch)) *
                    (VinNumber.CHECK_WEIGHTS[i] ?? 0),
            0,
        );
        const remainder = sum % 11;
        return (
            this.value.charAt(VinNumber.CHECK_DIGIT_INDEX) ===
            (remainder === 10 ? 'X' : String(remainder))
        );
    }

    /**
     * The model years the year code could mean (it repeats every 30 years), up to `maxYear`.
     * Empty for non-standard or NZ-assigned VINs.
     */
    modelYearCandidates(maxYear: number): number[] {
        if (!this.isStandard || this.isNzAssigned) return [];
        const offset = VinNumber.YEAR_CODES.indexOf(
            this.value.charAt(VinNumber.YEAR_CODE_INDEX),
        );
        if (offset === -1) return [];
        return VinNumber.YEAR_CYCLE_STARTS.map(
            (start) => start + offset,
        ).filter((y) => y <= maxYear);
    }

    /**
     * Chooses between candidates using the North American rule (position 7 is a letter from 2010
     * onwards). Other markets don't all follow it, so treat the result as a guess.
     */
    likeliestYear(candidates: readonly number[]): number | null {
        const isPost2010 = /[A-Z]/.test(
            this.value.charAt(VinNumber.CYCLE_HINT_INDEX),
        );
        return (
            candidates.find((y) => y >= 2010 === isPost2010) ??
            candidates[0] ??
            null
        );
    }
}
