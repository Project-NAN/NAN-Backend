import { ApiError, notFound } from '../../common/errors.js';
import { parseObjectId, parseZoneId } from '../../common/validators.js';
import { toPostResponse } from '../posts/posts.model.js';
import { PostStatus } from '../posts/posts.types.js';
import { FEED_PAGE_SIZE } from './feeds.types.js';

const feedMissing = () => new ApiError(503, 'feed_not_initialized', 'Zone feed has not been seeded');

export function createFeedsService({ repository, clock = () => new Date() }) {
  async function requireZone(zoneIdValue) {
    const zone = await repository.findZone(parseZoneId(zoneIdValue));
    if (!zone) throw notFound('Zone not found');
    return zone;
  }

  return {
    async addPost(zoneIdValue, postId) {
      const zone = await requireZone(zoneIdValue);
      const post = await repository.findPost(postId);
      if (!post) throw notFound('Post not found');
      if (post.zone_id !== zone._id) throw new ApiError(403, 'wrong_zone', 'Post belongs to another zone');
      const now = clock();
      if (post.status !== PostStatus.ACTIVE) throw new ApiError(409, 'not_active', 'Post is not active');
      if (post.expiration <= now) throw new ApiError(409, 'expired', 'Post has expired');

      const feed = await repository.addPost(zone._id, post._id, now);
      if (!feed) throw feedMissing();
      return {
        zone_id: zone._id,
        post_id: post._id.toString(),
        included: feed.posts.some(id => id.equals(post._id)),
      };
    },

    async getFeed(zoneIdValue, cursorValue) {
      const zone = await requireZone(zoneIdValue);
      const feed = await repository.findFeed(zone._id);
      if (!feed) throw feedMissing();

      const cursor = cursorValue === undefined ? undefined : parseObjectId(cursorValue, 'cursor');
      const rows = await repository.findVisiblePosts(zone._id, feed.posts, {
        cursor,
        now: clock(),
        limit: FEED_PAGE_SIZE + 1,
      });
      const page = rows.slice(0, FEED_PAGE_SIZE);
      return {
        zone: { id: zone._id, name: zone.name, label: zone.label },
        posts: page.map(toPostResponse),
        next_cursor: rows.length > FEED_PAGE_SIZE ? page.at(-1)._id.toString() : null,
      };
    },
  };
}
