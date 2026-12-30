import { ObjectId } from 'mongodb';

export function createFeedRepository(db) {
  const feeds = db.collection('feeds');
  const posts = db.collection('posts');

  return {
    postExists(postId) {
      return posts.findOne({ _id: new ObjectId(postId) }, { projection: { _id: 1 } });
    },

    // Adding the same post twice is a no-op.
    addPost(feedId, postId) {
      return feeds.updateOne(
        { _id: feedId },
        { $addToSet: { post_ids: new ObjectId(postId) }, $setOnInsert: { created_at: new Date() } },
        { upsert: true },
      );
    },

    async getFeed(feedId) {
      const feed = await feeds.findOne({ _id: feedId });
      if (!feed) return null;
      const found = await posts.find({ _id: { $in: feed.post_ids } }).toArray();
      found.sort((a, b) => b.created_at - a.created_at);
      return { feed_id: feed._id, posts: found };
    },

    async getFeedPage(feedId, limit, cursor) {
      const feed = await feeds.findOne({ _id: feedId });
      if (!feed) return null;

      const filter = { _id: { $in: feed.post_ids } };
      if (cursor) {
        filter.$or = [
          { created_at: { $lt: cursor.created_at } },
          { created_at: cursor.created_at, _id: { $lt: cursor._id } },
        ];
      }

      const found = await posts.find(filter)
        .sort({ created_at: -1, _id: -1 })
        .limit(limit + 1)
        .toArray();
      const hasMore = found.length > limit;
      const page = found.slice(0, limit);
      const last = page.at(-1);
      const nextCursor = hasMore
        ? Buffer.from(JSON.stringify({
          created_at: last.created_at.toISOString(),
          _id: last._id.toHexString(),
        })).toString('base64url')
        : null;

      return {
        feed_id: feed._id,
        posts: page,
        next_cursor: nextCursor,
        has_more: hasMore,
      };
    },
  };
}
