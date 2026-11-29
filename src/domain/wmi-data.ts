// World Manufacturer Identifier tables. Data only: lookup logic lives in manufacturer-registry.ts.

export const WMI_TO_MAKE: Record<string, string> = {
    // --- JAPAN (J) ---
    // Toyota / Lexus
    JTE: 'Toyota',
    JTF: 'Toyota',
    JTG: 'Toyota',
    JTH: 'Lexus',
    JTJ: 'Lexus',
    JTK: 'Toyota',
    JTL: 'Toyota',
    JTM: 'Toyota',
    JTN: 'Toyota',
    JTD: 'Toyota',
    JTB: 'Toyota',
    JTC: 'Toyota',
    // Nissan / Infiniti
    JN1: 'Nissan',
    JN3: 'Nissan',
    JN6: 'Nissan',
    JN8: 'Nissan',
    JNK: 'Infiniti',
    JNR: 'Infiniti',
    JNX: 'Infiniti',
    // Honda / Acura
    JHM: 'Honda',
    JHL: 'Honda',
    JH4: 'Acura',
    // Mazda
    JM0: 'Mazda',
    JM1: 'Mazda',
    JM3: 'Mazda',
    JM6: 'Mazda',
    JM7: 'Mazda',
    // Mitsubishi
    JA3: 'Mitsubishi',
    JA4: 'Mitsubishi',
    JMB: 'Mitsubishi',
    JMY: 'Mitsubishi',
    // Subaru
    JF1: 'Subaru',
    JF2: 'Subaru',
    // Suzuki
    JS1: 'Suzuki',
    JS2: 'Suzuki',
    JS3: 'Suzuki',
    JSA: 'Suzuki',
    // Isuzu
    JAA: 'Isuzu',
    JAB: 'Isuzu',
    JAC: 'Isuzu',
    JAL: 'Isuzu',
    JAM: 'Isuzu',
    // Daihatsu
    JD1: 'Daihatsu',
    JD2: 'Daihatsu',
    JDA: 'Daihatsu',

    // --- AUSTRALIA & NEW ZEALAND (6, 7) ---
    '6FP': 'Ford', // Ford Australia
    '6G1': 'Holden', // Holden (GM Australia)
    '6G2': 'Pontiac', // Holden-built Pontiac
    '6H8': 'Holden', // Holden (pre-2002)
    '6MM': 'Mitsubishi', // Mitsubishi Australia
    '6T1': 'Toyota', // Toyota Australia

    // --- SOUTH KOREA (K) ---
    KM8: 'Hyundai',
    KMH: 'Hyundai',
    KMF: 'Hyundai',
    KNA: 'Kia',
    KNB: 'Kia',
    KNC: 'Kia',
    KND: 'Kia',
    KNE: 'Kia',
    KPT: 'SsangYong',
    KL1: 'Holden',
    KL2: 'Daewoo',
    KLA: 'Daewoo', // Daewoo-built Holdens (e.g., Barina, Captiva, Cruze)

    // --- THAILAND (M) - Heavy source of NZ/AU Utes & Vans ---
    MNB: 'Ford', // Ford Ranger (Thailand)
    MM0: 'Mazda',
    MM8: 'Mazda', // Mazda BT-50 (Thailand)
    MMA: 'Mitsubishi',
    MMB: 'Mitsubishi',
    MMC: 'Mitsubishi',
    MMT: 'Mitsubishi', // Triton
    MNT: 'Nissan', // Navara (Thailand)
    MR0: 'Toyota',
    MR1: 'Toyota',
    MR2: 'Toyota', // Hilux / Fortuner
    MP1: 'Isuzu', // D-Max / MU-X

    // --- GERMANY (W) ---
    WAU: 'Audi',
    WUA: 'Audi',
    WBA: 'BMW',
    WBS: 'BMW',
    WBX: 'BMW',
    WBY: 'BMW',
    WDB: 'Mercedes-Benz',
    WDC: 'Mercedes-Benz',
    WDD: 'Mercedes-Benz',
    WDF: 'Mercedes-Benz',
    W1K: 'Mercedes-Benz',
    WP0: 'Porsche',
    WP1: 'Porsche',
    WVW: 'Volkswagen',
    WV1: 'Volkswagen',
    WV2: 'Volkswagen',
    W0L: 'Opel', // Often badged as Holden in NZ/AU (e.g., Astra, Vectra)

    // --- UK & EUROPE (S, V, Z, Y) ---
    SAJ: 'Jaguar',
    SAL: 'Land Rover',
    SAR: 'Rover',
    SAX: 'Rover',
    SBM: 'McLaren',
    SCC: 'Lotus',
    SCF: 'Aston Martin',
    SFD: 'Alexander Dennis',
    SHH: 'Honda',
    SHS: 'Honda', // UK-built Hondas (Civic/CR-V)
    SJN: 'Nissan', // UK-built Nissans (Qashqai/Juke)
    TMB: 'Skoda',
    TRU: 'Audi',
    TSM: 'Suzuki', // Hungary-built Suzukis (Swift/Vitara)
    VF1: 'Renault',
    VF3: 'Peugeot',
    VF7: 'Citroen',
    VR1: 'DS',
    VSS: 'Seat',
    VSK: 'Nissan', // Spain-built Nissans (Navara/Pathfinder)
    YS2: 'Scania',
    YS3: 'Saab',
    YV1: 'Volvo',
    YV4: 'Volvo',
    ZAR: 'Alfa Romeo',
    ZFA: 'Fiat',
    ZFF: 'Ferrari',
    ZHW: 'Lamborghini',
    ZLA: 'Lancia',

    // --- NORTH AMERICA (1, 2, 3, 4, 5) ---
    '1FA': 'Ford',
    '1FB': 'Ford',
    '1FC': 'Ford',
    '1FD': 'Ford',
    '1FM': 'Ford',
    '1FT': 'Ford',
    '1G1': 'Chevrolet',
    '1G6': 'Cadillac',
    '1GC': 'Chevrolet',
    '1GT': 'GMC',
    '1GY': 'Cadillac',
    '1C3': 'Chrysler',
    '1C4': 'Chrysler',
    '1C6': 'Ram',
    '1D3': 'Dodge',
    '1D7': 'Dodge',
    '1J4': 'Jeep',
    '1J8': 'Jeep',
    '1HG': 'Honda',
    '19U': 'Acura',
    '1N4': 'Nissan',
    '1NX': 'Toyota',
    '1VW': 'Volkswagen',
    '2HG': 'Honda',
    '2T1': 'Toyota',
    '2FA': 'Ford',
    '2FM': 'Ford',
    '3FA': 'Ford',
    '3G1': 'Chevrolet',
    '3N1': 'Nissan',
    '3VW': 'Volkswagen',
    '4T1': 'Toyota',
    '4T3': 'Toyota',
    '4T4': 'Toyota',
    '4US': 'BMW',
    '5YJ': 'Tesla',
    '5NP': 'Hyundai',
    '5TD': 'Toyota',
    '5UX': 'BMW',
    '5XX': 'Kia',
};

// 2-character fallbacks, used only when the 3-character WMI isn't listed.
export const WMI_PREFIX_FALLBACK: Record<string, string> = {
    JT: 'Toyota',
    JN: 'Nissan',
    JH: 'Honda',
    JM: 'Mazda',
    JA: 'Mitsubishi',
    JF: 'Subaru',
    JS: 'Suzuki',
    KM: 'Hyundai',
    KN: 'Kia',
    WB: 'BMW',
    WD: 'Mercedes-Benz',
    WV: 'Volkswagen',
    WA: 'Audi',
    WP: 'Porsche',
    YV: 'Volvo',
    ZF: 'Ferrari',
    '5Y': 'Tesla',
};
