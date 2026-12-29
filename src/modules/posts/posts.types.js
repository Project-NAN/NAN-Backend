export const UiType = Object.freeze({
  NORMAL_TEXT: 'normal-text',
  NORMAL_IMAGE: 'normal-image',
  POLL_TEXT: 'poll-text',
  POLL_IMAGE: 'poll-image',
});

export const GroupType = Object.freeze({
  ASK: 'ask',
  FIND: 'find',
  DO: 'do',
});

export const PostStatus = Object.freeze({
  RESOLVED: 'resolved',
  ACTIVE: 'active',
  CLOSED: 'closed',
});

/**
 * @typedef {import('mongodb').ObjectId} ObjectId
 * @typedef {{ id: string, text: string|null, image_url: string|null, votes: number }} PollOption
 * @typedef {{ options: PollOption[] } | null} Poll
 * @typedef {{ id: ObjectId, display_name: string|null, avatar_url: string|null }} Author
 *
 * @typedef {object} PostContent
 * @property {string} ui_type      One of UiType
 * @property {string} group_type   One of GroupType
 * @property {string} title
 * @property {string} body
 * @property {string|null} image   Single URL for normal-image, otherwise null
 * @property {Poll} poll           Required for poll types, otherwise null
 *
 * @typedef {object} PostDocument  Stored shape; MongoDB `_id` is the post id
 * @property {ObjectId} _id
 * @property {Author} author
 * @property {string} ui_type
 * @property {string} group_type
 * @property {Date} created_at
 * @property {Date} expiration
 * @property {string} title
 * @property {string} body
 * @property {string|null} image
 * @property {Poll} poll
 * @property {string} zone_id
 * @property {null} user_location_created_at
 * @property {string} status       One of PostStatus
 * @property {ObjectId[]} replies_id
 * @property {Date|null} resolved_at
 * @property {ObjectId|null} resolved_by
 */

export {};
