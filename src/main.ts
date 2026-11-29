import { CheerioCrawler } from 'crawlee';
import { router } from './router.js';

const crawler = new CheerioCrawler({
    requestHandler: router,
    maxRequestRetries: 10,

    maxRequestsPerCrawl: 200, // Limit to 100 requests for testing purposes
});

await crawler.run([
    'https://home.pickapart.co.nz/PickAPart/ProductNewDetailsNew?Aid=301105',
    'https://home.pickapart.co.nz/PickAPart/ProductNewDetailsNew?Aid=302217',
    'https://home.pickapart.co.nz/PickAPart/ProductNewDetailsNew?Aid=301100',
]);
