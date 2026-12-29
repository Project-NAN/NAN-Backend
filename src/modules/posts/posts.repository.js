import { PostStatus } from './posts.types.js';

export function createPostsRepository(db) {
  const posts = db.collection('posts');

  return {
    findZone: zoneId => db.collection('zones').findOne({ _id: zoneId, active: true }),
    findUser: userId => db.collection('users').findOne({ _id: userId }),
    insert: post => posts.insertOne(post),
    findById: postId => posts.findOne({ _id: postId }),

    listByZone: (zoneId, { cursor, limit }) => posts
      .find({ zone_id: zoneId, status: { $ne: PostStatus.CLOSED }, ...(cursor && { _id: { $lt: cursor } }) })
      .sort({ _id: -1 })
      .limit(limit)
      .toArray(),

    /** Updates only active, unexpired posts; zone_id is never changed. */
    updateContent: (postId, zoneId, changes, now) => posts.findOneAndUpdate(
      { _id: postId, zone_id: zoneId, status: PostStatus.ACTIVE, expiration: { $gt: now } },
      { $set: changes },
      { returnDocument: 'after' },
    ),

    /** Soft delete: the post is kept but marked closed. */
    closeById: (postId, zoneId) => posts.updateOne(
      { _id: postId, zone_id: zoneId, status: { $ne: PostStatus.CLOSED } },
      { $set: { status: PostStatus.CLOSED } },
    ),
  };
}
