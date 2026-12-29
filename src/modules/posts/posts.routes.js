import { Router } from 'express';

// Authentication is deferred: X-User-Id identifies an existing user but is not verified.
const userIdFrom = req => req.get('X-User-Id');

export function createPostsRouter(service) {
  const router = Router();

  router.get('/', async (req, res) => {
    res.json(await service.list(req.query.zone_id, req.query.cursor));
  });

  router.get('/:id', async (req, res) => {
    res.json(await service.getById(req.params.id, req.query.zone_id));
  });

  router.post('/', async (req, res) => {
    res.status(201).json(await service.create(req.body, userIdFrom(req)));
  });

  router.patch('/:id', async (req, res) => {
    res.json(await service.update(req.params.id, req.body, userIdFrom(req)));
  });

  router.delete('/:id', async (req, res) => {
    await service.remove(req.params.id, req.query.zone_id, userIdFrom(req));
    res.status(204).end();
  });

  return router;
}
