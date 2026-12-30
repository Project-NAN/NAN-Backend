import { ObjectId } from 'mongodb';

const isNonEmptyString = (value) => typeof value === 'string' && value.trim() !== '';

export function createFeedController(repository) {
  return {
    async addPost(req, res) {
      const { feed_id, post_id } = req.body ?? {};
      if (!isNonEmptyString(feed_id)) {
        return res.status(400).json({ error: 'feed_id is required' });
      }
      if (typeof post_id !== 'string' || !ObjectId.isValid(post_id)) {
        return res.status(400).json({ error: 'post_id must be a valid post id' });
      }

      try {
        if (!(await repository.postExists(post_id))) {
          return res.status(404).json({ error: 'Post not found' });
        }
        await repository.addPost(feed_id.trim(), post_id);
        res.status(201).json({ feed_id: feed_id.trim(), post_id });
      } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to add post to feed' });
      }
    },

    async getFeed(req, res) {
      try {
        const feed = await repository.getFeed(req.params.id);
        if (!feed) return res.status(404).json({ error: 'Feed not found' });
        res.json(feed);
      } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch feed' });
      }
    },
  };
}
