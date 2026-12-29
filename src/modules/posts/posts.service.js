import { ObjectId } from 'mongodb';
import { ApiError, notFound } from '../../common/errors.js';
import { parseObjectId, parseZoneId } from '../../common/validators.js';
import { Post, toPostResponse } from './posts.model.js';
import { validateCreatePost, validateUpdatePost } from './posts.schema.js';
import { PostStatus } from './posts.types.js';

const PAGE_SIZE = 20;

export function createPostsService({ repository, feedsClient, clock = () => new Date(), makeId = () => new ObjectId() }) {
  async function requireZone(zoneIdValue) {
    const zoneId = parseZoneId(zoneIdValue);
    if (!await repository.findZone(zoneId)) throw notFound('Zone not found');
    return zoneId;
  }

  async function loadPost(postIdValue, zoneIdValue) {
    const zoneId = await requireZone(zoneIdValue);
    const post = await repository.findById(parseObjectId(postIdValue, 'post id'));
    if (!post || post.status === PostStatus.CLOSED) throw notFound('Post not found');
    if (post.zone_id !== zoneId) throw new ApiError(403, 'wrong_zone', 'Post belongs to another zone');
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
      await requireZone(zoneId);
      const user = await repository.findUser(userId);
      if (!user) throw notFound('User not found');

      const post = new Post({
        id: makeId(),
        author: { id: user._id, display_name: user.display_name ?? user.name ?? null, avatar_url: user.avatar_url ?? null },
        content,
        zoneId,
        createdAt: clock(),
        durationMs,
      }).toDocument();

      await repository.insert(post);
      try {
        await feedsClient.addPost(zoneId, post._id.toString());
      } catch {
        throw new ApiError(503, 'feed_update_failed', 'Post was saved but the zone feed was not updated', {
          post_id: post._id.toString(),
          zone_id: zoneId,
        });
      }
      return toPostResponse(post);
    },

    async getById(postId, zoneId) {
      return toPostResponse(await loadPost(postId, zoneId));
    },

    async list(zoneIdValue, cursorValue) {
      const zoneId = await requireZone(zoneIdValue);
      const cursor = cursorValue === undefined ? undefined : parseObjectId(cursorValue, 'cursor');
      const rows = await repository.listByZone(zoneId, { cursor, limit: PAGE_SIZE + 1 });
      const page = rows.slice(0, PAGE_SIZE);
      return {
        posts: page.map(toPostResponse),
        next_cursor: rows.length > PAGE_SIZE ? page.at(-1)._id.toString() : null,
      };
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
