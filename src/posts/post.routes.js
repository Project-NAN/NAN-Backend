import { Router } from 'express';
import { createPostRepository } from './post.repository.js';
import { createPostService } from './post.service.js';
import { createPostController } from './post.controller.js';

export function createPostRouter(db) {
  const controller = createPostController(createPostService(createPostRepository(db)));
  const router = Router();

  router.post('/', controller.create);
  router.get('/', controller.listByAuthor);
  router.get('/:id', controller.getById);

  return router;
}
