// Authentication is deferred: X-User-Id identifies an existing user but is not verified.
const userIdFrom = req => req.get('X-User-Id');

export function createPostsController(postsService) {
  return {
    list: async (req, res) => {
      res.json(await postsService.list(req.query.zone_id, req.query.cursor));
    },

    getById: async (req, res) => {
      res.json(await postsService.getById(req.params.id, req.query.zone_id));
    },

    create: async (req, res) => {
      res.status(201).json(await postsService.create(req.body, userIdFrom(req)));
    },

    update: async (req, res) => {
      res.json(await postsService.update(req.params.id, req.body, userIdFrom(req)));
    },

    remove: async (req, res) => {
      await postsService.remove(req.params.id, req.query.zone_id, userIdFrom(req));
      res.status(204).end();
    },
  };
}
