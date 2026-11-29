import type { CheerioAPI } from 'crawlee';
import type { RawScrapedFields } from '../core/types.js';

/**
 * Any DOM node (element, text, comment...). Derived from Crawlee's own CheerioAPI type rather than
 * imported from 'cheerio', because the two can resolve to different (CJS vs ESM) typings.
 */
type DomNode = ReturnType<ReturnType<CheerioAPI['root']>['contents']>[number];

/**
 * Pulls "<strong>Label</strong>: value" pairs out of a page. This is the only class that knows
 * how the HTML is laid out; if a site changes, this is the only thing to change.
 */
export class FieldExtractor {
    /**
     * @returns label -> value for every labelled field with a non-empty value.
     *          If a label appears twice, the first occurrence wins.
     */
    extract($: CheerioAPI): RawScrapedFields {
        const fields: RawScrapedFields = {};

        $('strong').each((_, element) => {
            const label = this.labelOf($, element);
            if (!label || label in fields) return;

            const value = this.valueAfter($, element);
            if (value) fields[label] = value;
        });

        return fields;
    }

    private labelOf($: CheerioAPI, element: DomNode): string {
        return $(element).text().replace(/:\s*$/, '').trim();
    }

    /**
     * The text between the label and the next label or line break. A single line break straight
     * after the label is allowed, for "<strong>Make</strong><br>Honda" layouts.
     */
    private valueAfter($: CheerioAPI, label: DomNode): string {
        let node = label.next;
        if (node && this.isBreak(node)) node = node.next;

        let text = '';
        for (; node && !this.isBoundary(node); node = node.next) {
            text += $(node).text();
        }
        return text.replace(/^[:\s]+/, '').trim();
    }

    private isBreak(node: DomNode | null): boolean {
        return node?.type === 'tag' && node.name === 'br';
    }

    private isBoundary(node: DomNode | null): boolean {
        return (
            node?.type === 'tag' &&
            (node.name === 'strong' || node.name === 'br')
        );
    }
}
