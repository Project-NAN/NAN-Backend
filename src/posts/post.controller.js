import { ValidationError } from './post.service.js';

export function createPostController(service) {
  return {
    async create(req, res) {
      try {
        const post = await service.createPost(req.body);
        res.status(201).json(post);
      } catch (err) {
        if (err instanceof ValidationError) {
          return res.status(400).json({ error: err.message, details: err.errors });
        }
        console.error(err);
        res.status(500).json({ error: 'Failed to create post' });
      }
    },

    async getById(req, res) {
      try {
        const post = await service.getPostById(req.params.id);
        if (!post) return res.status(404).json({ error: 'Post not found' });
        res.json(post);
      } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch post' });
      }
    },

    async listByAuthor(req, res) {
      const { author } = req.query;
      if (typeof author !== 'string' || author.trim() === '') {
        return res.status(400).json({ error: 'author query parameter is required' });
      }
      try {
        res.json(await service.getPostsByAuthor(author.trim()));
      } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch posts' });
      }
    },
  };
}
