import { createFeedsController } from './feeds.controller.js';
import { createFeedsRepository } from './feeds.repository.js';
import { createFeedsRouter } from './feeds.routes.js';
import { createFeedsService } from './feeds.service.js';

export { createFeedsClient } from './feeds.client.js';

/** Builds the /feeds router from a database handle. */
export function createFeedsModule({ db }) {
  const service = createFeedsService({ repository: createFeedsRepository(db) });
  return createFeedsRouter(createFeedsController(service));
}
