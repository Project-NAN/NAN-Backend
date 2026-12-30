export const GROUP_TYPES = ['ask', 'find', 'do'];
export const POST_STATUSES = ['active', 'resolved', 'closed'];

const REQUIRED_STRINGS = ['author', 'zone_id', 'cluster_id', 'user_location_created_at'];
const OPTIONAL_STRINGS = ['title', 'body', 'image', 'video'];

const isNonEmptyString = (value) => typeof value === 'string' && value.trim() !== '';
const isPlainObject = (value) =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

// Returns a list of human-readable problems; empty list means the input is valid.
export function validateNewPost(input) {
  const errors = [];

  if (!isPlainObject(input)) {
    return ['request body must be a JSON object'];
  }

  for (const field of REQUIRED_STRINGS) {
    if (!isNonEmptyString(input[field])) {
      errors.push(`${field} is required and must be a non-empty string`);
    }
  }

  if (!GROUP_TYPES.includes(input.group_type)) {
    errors.push(`group_type must be one of: ${GROUP_TYPES.join(', ')}`);
  }

  for (const field of OPTIONAL_STRINGS) {
    if (input[field] != null && !isNonEmptyString(input[field])) {
      errors.push(`${field} must be a non-empty string when provided`);
    }
  }

  if (input.poll != null && !isPlainObject(input.poll)) {
    errors.push('poll must be a JSON object when provided');
  }

  const hasContent = [...OPTIONAL_STRINGS, 'poll'].some((field) => input[field] != null);
  if (!hasContent) {
    errors.push('at least one of title, body, image, video or poll is required');
  }

  if (input.expiration != null) {
    const expiration = new Date(input.expiration);
    if (Number.isNaN(expiration.getTime())) {
      errors.push('expiration must be a valid date');
    } else if (expiration <= new Date()) {
      errors.push('expiration must be in the future');
    }
  }

  return errors;
}

// Builds the stored document. Server-controlled fields are never taken from the client.
export function buildPost(input) {
  const post = {
    author: input.author.trim(),
    group_type: input.group_type,
    zone_id: input.zone_id.trim(),
    cluster_id: input.cluster_id.trim(),
    user_location_created_at: input.user_location_created_at.trim(),
    created_at: new Date(),
    expiration: input.expiration != null ? new Date(input.expiration) : null,
    status: 'active',
    replies_id: [],
    resolved_at: null,
    resolved_by: null,
  };

  for (const field of OPTIONAL_STRINGS) {
    if (input[field] != null) post[field] = input[field].trim();
  }
  if (input.poll != null) post.poll = input.poll;

  return post;
}
