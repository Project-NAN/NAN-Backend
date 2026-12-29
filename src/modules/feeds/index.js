import { createFeedsRepository } from './feeds.repository.js';
import { createFeedsRouter } from './feeds.routes.js';
import { createFeedsService } from './feeds.service.js';

/** Returns the feeds service (used by posts) and the /feeds router. */
export function createFeedsModule({ db, zones }) {
  const service = createFeedsService({ repository: createFeedsRepository(db), zones });
  return { service, router: createFeedsRouter(service) };
}
