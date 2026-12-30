import { buildPost, validateNewPost } from './post.model.js';

export class ValidationError extends Error {
  constructor(errors) {
    super('Invalid post');
    this.errors = errors;
  }
}

export function createPostService(repository) {
  return {
    async createPost(input) {
      const errors = validateNewPost(input);
      if (errors.length > 0) throw new ValidationError(errors);
      return repository.insert(buildPost(input));
    },

    getPostById(id) {
      return repository.findById(id);
    },

    getPostsByAuthor(author) {
      return repository.findByAuthor(author);
    },
  };
}
