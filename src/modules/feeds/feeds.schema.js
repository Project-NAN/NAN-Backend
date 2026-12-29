import { assertAllowedFields, parseObjectId } from '../../common/validators.js';

/** Body of POST /feeds/:zoneId/posts. */
export function validateAddPost(body) {
  assertAllowedFields(body, ['post_id']);
  return parseObjectId(body.post_id, 'post_id');
}
