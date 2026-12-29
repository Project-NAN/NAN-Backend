export const FEED_CAPACITY = 200;
export const FEED_PAGE_SIZE = 20;

/**
 * @typedef {import('mongodb').ObjectId} ObjectId
 *
 * @typedef {object} ZoneDocument   Created only by the seed script
 * @property {string} _id           The zone id
 * @property {string} name
 * @property {string} label
 * @property {boolean} active      Only active zones accept posts and serve feeds
 *
 * @typedef {object} FeedDocument   One document per zone, created by the seed script
 * @property {string} _id           The zone id
 * @property {ObjectId[]} posts     Newest first, at most FEED_CAPACITY ids
 * @property {Date} updated_at
 *
 * @typedef {{ zone_id: string, post_id: string, included: boolean }} AddPostResult
 */

export {};
