import { validateAddPost } from './feeds.schema.js';

export function createFeedsController(feedsService) {
  return {
    getFeed: async (req, res) => {
      res.json(await feedsService.getFeed(req.params.zoneId, req.query.cursor));
    },

    addPost: async (req, res) => {
      res.json(await feedsService.addPost(req.params.zoneId, validateAddPost(req.body)));
    },
  };
}
