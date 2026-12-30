import { Router } from 'express';
import { createFeedRepository } from './feed.repository.js';
import { createFeedController } from './feed.controller.js';

export function createFeedRouter(db) {
  const controller = createFeedController(createFeedRepository(db));
  const router = Router();

  router.post('/', controller.addPost);
  router.get('/:id', controller.getFeed);
  router.get('/:id/page', controller.getFeedPage);

  return router;
}
