import { Router } from 'express';

export function createFeedsRouter(controller) {
  const router = Router();

  router.get('/:zoneId', controller.getFeed);
  router.post('/:zoneId/posts', controller.addPost);

  return router;
}
