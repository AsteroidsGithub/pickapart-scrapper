import { createCheerioRouter } from 'crawlee';
import { VehiclePageHandler } from './scraping/vehicle-page-handler.js';

const vehiclePage = VehiclePageHandler.create();

export const router = createCheerioRouter();
router.addDefaultHandler((context) => vehiclePage.handle(context));
