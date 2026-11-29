import type { CheerioAPI } from 'crawlee';
import { load } from 'cheerio';

/** Parses an HTML string the way the crawler would. Test helper. */
export function parseHtml(html: string): CheerioAPI {
    // 'cheerio' and Crawlee can resolve to different (CJS vs ESM) typings of the same runtime object.
    return load(html) as unknown as CheerioAPI;
}
