import { PostStatus } from '../posts/posts.types.js';

export const FEED_CAPACITY = 200;

export function createFeedsRepository(db) {
  const feeds = db.collection('feeds');
  const posts = db.collection('posts');

  return {
    findFeed: zoneId => feeds.findOne({ _id: zoneId }),

    findVisiblePosts: (zoneId, postIds, { cursor, now, limit }) => posts
      .find({
        _id: { $in: postIds, ...(cursor && { $lt: cursor }) },
        zone_id: zoneId,
        status: PostStatus.ACTIVE,
        expiration: { $gt: now },
      })
      .sort({ _id: -1 })
      .limit(limit)
      .toArray(),

    /** Pushes the id to the front once and caps the list. Returns false if the feed does not exist. */
    async addPost(zoneId, postId, now) {
      const { matchedCount } = await feeds.updateOne(
        { _id: zoneId, posts: { $ne: postId } },
        { $push: { posts: { $each: [postId], $position: 0, $slice: FEED_CAPACITY } }, $set: { updated_at: now } },
      );
      return matchedCount > 0 || (await feeds.countDocuments({ _id: zoneId }, { limit: 1 })) > 0;
    },
  };
}
