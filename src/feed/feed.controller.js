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

    async getFeedPage(req, res) {
      const { limit = '20', cursor } = req.query;
      if (typeof limit !== 'string' || !/^[1-9]\d*$/.test(limit) || Number(limit) > 50) {
        return res.status(400).json({ error: 'limit must be an integer between 1 and 50' });
      }

      let after = null;
      if (cursor !== undefined) {
        try {
          if (typeof cursor !== 'string' || !/^[A-Za-z0-9_-]+$/.test(cursor)) {
            throw new Error('Invalid cursor encoding');
          }
          const decoded = JSON.parse(Buffer.from(cursor, 'base64url').toString('utf8'));
          if (typeof decoded?.created_at !== 'string'
            || !Number.isFinite(Date.parse(decoded.created_at))
            || typeof decoded?._id !== 'string'
            || !ObjectId.isValid(decoded._id)) {
            throw new Error('Invalid cursor fields');
          }
          after = { created_at: new Date(decoded.created_at), _id: new ObjectId(decoded._id) };
        } catch {
          return res.status(400).json({ error: 'cursor must be a valid next_cursor from a feed page' });
        }
      }

      try {
        const feed = await repository.getFeedPage(req.params.id, Number(limit), after);
        if (!feed) return res.status(404).json({ error: 'Feed not found' });
        res.json(feed);
      } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch feed page' });
      }
    },
  };
}
