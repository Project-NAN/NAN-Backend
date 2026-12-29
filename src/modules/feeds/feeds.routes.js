import { Router } from 'express';

export function createFeedsRouter(service) {
  const router = Router();

  router.get('/:zoneId', async (req, res) => {
    res.json(await service.getFeed(req.params.zoneId, req.query.cursor));
  });

  return router;
}
