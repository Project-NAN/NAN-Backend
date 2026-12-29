import { PostStatus } from './posts.types.js';

export class Post {
  #document;

  /** `content` must already be validated by posts.schema.js. */
  constructor({ id, author, content, zoneId, createdAt, durationMs }) {
    this.#document = {
      _id: id,
      author: { ...author },
      ui_type: content.ui_type,
      group_type: content.group_type,
      created_at: createdAt,
      expiration: new Date(createdAt.getTime() + durationMs),
      title: content.title,
      body: content.body,
      image: content.image,
      poll: content.poll ? structuredClone(content.poll) : null,
      zone_id: zoneId,
      user_location_created_at: null,
      status: PostStatus.ACTIVE,
      replies_id: [],
      resolved_at: null,
      resolved_by: null,
    };
  }

  toDocument() {
    const doc = this.#document;
    return {
      ...doc,
      author: { ...doc.author },
      poll: doc.poll ? structuredClone(doc.poll) : null,
      replies_id: [...doc.replies_id],
    };
  }
}

/** API representation. `user_location_created_at` is never returned. */
export function toPostResponse(doc) {
  return {
    id: doc._id.toString(),
    author: {
      id: doc.author.id.toString(),
      display_name: doc.author.display_name,
      avatar_url: doc.author.avatar_url,
    },
    ui_type: doc.ui_type,
    group_type: doc.group_type,
    created_at: doc.created_at,
    expiration: doc.expiration,
    title: doc.title,
    body: doc.body,
    image: doc.image,
    poll: doc.poll,
    zone_id: doc.zone_id,
    status: doc.status,
    replies_id: doc.replies_id.map(replyId => replyId.toString()),
    resolved_at: doc.resolved_at,
    resolved_by: doc.resolved_by?.toString() ?? null,
  };
}
