import { ApiError } from '../../common/errors.js';
import { PAGE_SIZE, parseCursor, toPage } from '../../common/pagination.js';
import { toPostResponse } from '../posts/posts.model.js';

const feedMissing = () => new ApiError(503, 'feed_not_initialized', 'Zone feed has not been seeded');

export function createFeedsService({ repository, zones, clock = () => new Date() }) {
  return {
    /** Throws if the zone's feed was never seeded, so posts are not stored where no feed can show them. */
    async assertReady(zoneId) {
      if (!await repository.findFeed(zoneId)) throw feedMissing();
    },

    /** Called by the posts service after a post is stored. Not exposed over HTTP. */
    async addPost(zoneId, postId) {
      if (!await repository.addPost(zoneId, postId, clock())) throw feedMissing();
    },

    async getFeed(zoneIdValue, cursorValue) {
      const zone = await zones.requireActive(zoneIdValue);
      const feed = await repository.findFeed(zone._id);
      if (!feed) throw feedMissing();

      const rows = await repository.findVisiblePosts(zone._id, feed.posts, {
        cursor: parseCursor(cursorValue),
        now: clock(),
        limit: PAGE_SIZE + 1,
      });
      return {
        zone: { id: zone._id, name: zone.name, label: zone.label },
        ...toPage(rows, toPostResponse),
      };
    },
  };
}
