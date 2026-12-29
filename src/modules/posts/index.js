import { createPostsRepository } from './posts.repository.js';
import { createPostsRouter } from './posts.routes.js';
import { createPostsService } from './posts.service.js';

/** Builds the /posts router. `zones` and `feeds` are the zones and feeds services. */
export function createPostsModule({ db, zones, feeds }) {
  const service = createPostsService({ repository: createPostsRepository(db), zones, feeds });
  return createPostsRouter(service);
}
