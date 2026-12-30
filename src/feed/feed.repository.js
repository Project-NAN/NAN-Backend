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
  };
}
