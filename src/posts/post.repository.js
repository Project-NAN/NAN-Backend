import { ObjectId } from 'mongodb';

export function createPostRepository(db) {
  const posts = db.collection('posts');

  return {
    async insert(post) {
      const { insertedId } = await posts.insertOne(post);
      return { _id: insertedId, ...post };
    },

    findById(id) {
      if (!ObjectId.isValid(id)) return null;
      return posts.findOne({ _id: new ObjectId(id) });
    },

    findByAuthor(author) {
      return posts.find({ author }).sort({ created_at: -1 }).toArray();
    },
  };
}
