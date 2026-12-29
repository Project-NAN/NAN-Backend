import { PostStatus } from '../posts/posts.types.js';
import { FEED_CAPACITY } from './feeds.types.js';

export function createFeedsRepository(db) {
  const feeds = db.collection('feeds');
  const posts = db.collection('posts');

  return {
    findZone: zoneId => db.collection('zones').findOne({ _id: zoneId, active: true }),
    findPost: postId => posts.findOne({ _id: postId }),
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

    /** Adds the id once, keeps ids newest first and caps the list (MongoDB 5.2+). */
    addPost: (zoneId, postId, now) => feeds.findOneAndUpdate(
      { _id: zoneId },
      [
        { $set: { next_posts: { $slice: [{ $sortArray: { input: { $setUnion: ['$posts', [postId]] }, sortBy: -1 } }, FEED_CAPACITY] } } },
        { $set: { updated_at: { $cond: [{ $eq: ['$posts', '$next_posts'] }, '$updated_at', now] }, posts: '$next_posts' } },
        { $unset: 'next_posts' },
      ],
      { returnDocument: 'after' },
    ),
  };
}
