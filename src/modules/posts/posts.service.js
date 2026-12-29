import { ObjectId } from 'mongodb';
import { ApiError, notFound } from '../../common/errors.js';
import { PAGE_SIZE, parseCursor, toPage } from '../../common/pagination.js';
import { parseObjectId } from '../../common/validators.js';
import { buildPost, toPostResponse } from './posts.model.js';
import { validateCreatePost, validateUpdatePost } from './posts.schema.js';
import { PostStatus } from './posts.types.js';

export function createPostsService({ repository, zones, feeds, clock = () => new Date(), makeId = () => new ObjectId() }) {
  async function loadPost(postIdValue, zoneIdValue) {
    const zone = await zones.requireActive(zoneIdValue);
    const post = await repository.findById(parseObjectId(postIdValue, 'post id'));
    if (!post || post.status === PostStatus.CLOSED) throw notFound('Post not found');
    if (post.zone_id !== zone._id) throw new ApiError(403, 'wrong_zone', 'Post belongs to another zone');
    return post;
  }

  function assertAuthor(post, userIdValue) {
    if (!post.author.id.equals(parseObjectId(userIdValue, 'X-User-Id'))) {
      throw new ApiError(403, 'forbidden', 'Only the author can change this post');
    }
  }

  return {
    async create(input, userIdValue) {
      const { zoneId, durationMs, content } = validateCreatePost(input);
      const userId = parseObjectId(userIdValue, 'X-User-Id');
      const zone = await zones.requireActive(zoneId);
      await feeds.assertReady(zone._id);
      const user = await repository.findUser(userId);
      if (!user) throw notFound('User not found');

      const post = buildPost({
        id: makeId(),
        author: { id: user._id, display_name: user.display_name ?? user.name ?? null, avatar_url: user.avatar_url ?? null },
        content,
        zoneId: zone._id,
        createdAt: clock(),
        durationMs,
      });

      await repository.insert(post);
      // Repeatable: adding an id that is already in the feed changes nothing.
      await feeds.addPost(zone._id, post._id);
      return toPostResponse(post);
    },

    async getById(postId, zoneId) {
      return toPostResponse(await loadPost(postId, zoneId));
    },

    async list(zoneIdValue, cursorValue) {
      const zone = await zones.requireActive(zoneIdValue);
      const rows = await repository.listByZone(zone._id, { cursor: parseCursor(cursorValue), limit: PAGE_SIZE + 1 });
      return toPage(rows, toPostResponse);
    },

    async update(postId, input, userIdValue) {
      const post = await loadPost(postId, input?.zone_id);
      assertAuthor(post, userIdValue);
      const now = clock();
      if (post.status !== PostStatus.ACTIVE) throw new ApiError(409, 'not_active', 'Post is not active');
      if (post.expiration <= now) throw new ApiError(409, 'expired', 'Post has expired');

      const changes = validateUpdatePost(input, post);
      const updated = await repository.updateContent(post._id, post.zone_id, changes, now);
      if (!updated) throw new ApiError(409, 'not_active', 'Post changed before the update');
      return toPostResponse(updated);
    },

    async remove(postId, zoneId, userIdValue) {
      const post = await loadPost(postId, zoneId);
      assertAuthor(post, userIdValue);
      await repository.closeById(post._id, post.zone_id);
    },
  };
}
