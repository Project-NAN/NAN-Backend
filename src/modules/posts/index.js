import { createPostsController } from './posts.controller.js';
import { createPostsRepository } from './posts.repository.js';
import { createPostsRouter } from './posts.routes.js';
import { createPostsService } from './posts.service.js';

/** Builds the /posts router from a database handle and the feeds API client. */
export function createPostsModule({ db, feedsClient }) {
  const service = createPostsService({ repository: createPostsRepository(db), feedsClient });
  return createPostsRouter(createPostsController(service));
}
