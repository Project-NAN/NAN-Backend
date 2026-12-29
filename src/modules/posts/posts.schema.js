import { invalid } from '../../common/errors.js';
import { assertAllowedFields, isHttpUrl, parseZoneId } from '../../common/validators.js';
import { GroupType, UiType } from './posts.types.js';

export const CONTENT_FIELDS = ['ui_type', 'group_type', 'title', 'body', 'image', 'poll'];
const CREATE_FIELDS = [...CONTENT_FIELDS, 'zone_id', 'duration'];
const UPDATE_FIELDS = [...CONTENT_FIELDS, 'zone_id'];

const UI_TYPES = Object.values(UiType);
const GROUP_TYPES = Object.values(GroupType);
const DURATIONS_MS = { '1h': 3_600_000, '6h': 21_600_000, '24h': 86_400_000, '48h': 172_800_000 };
const LIMITS = { title: 120, body: 2000, pollOptionsMin: 2, pollOptionsMax: 4 };

function requiredText(value, field, max) {
  if (typeof value !== 'string' || !value.trim() || value.length > max) {
    throw invalid(`${field} is required and must be at most ${max} characters`);
  }
  return value.trim();
}

function validatePoll(uiType, poll) {
  const isTextPoll = uiType === UiType.POLL_TEXT;
  const options = poll?.options;
  if (!Array.isArray(options) || options.length < LIMITS.pollOptionsMin || options.length > LIMITS.pollOptionsMax) {
    throw invalid(`poll.options must contain ${LIMITS.pollOptionsMin}-${LIMITS.pollOptionsMax} options`);
  }
  const ids = new Set();
  const normalized = options.map(option => {
    if (!option || typeof option.id !== 'string' || !option.id || option.id.length > 64 || ids.has(option.id)) {
      throw invalid('Each poll option needs a unique id');
    }
    ids.add(option.id);
    if (isTextPoll) {
      return { id: option.id, text: requiredText(option.text, 'poll option text', LIMITS.body), image_url: null, votes: 0 };
    }
    if (!isHttpUrl(option.image_url)) throw invalid('Each poll-image option needs an image_url');
    return { id: option.id, text: null, image_url: option.image_url, votes: 0 };
  });
  return { options: normalized };
}

/** Validates post content and returns a normalized copy. */
export function validateContent(raw) {
  const { ui_type, group_type } = raw;
  const image = raw.image ?? null;
  const poll = raw.poll ?? null;

  if (!UI_TYPES.includes(ui_type)) throw invalid(`ui_type must be one of: ${UI_TYPES.join(', ')}`);
  if (!GROUP_TYPES.includes(group_type)) throw invalid(`group_type must be one of: ${GROUP_TYPES.join(', ')}`);

  if (ui_type === UiType.NORMAL_IMAGE ? !isHttpUrl(image) : image !== null) {
    throw invalid('image must be a single URL for normal-image posts and null otherwise');
  }

  const isPoll = ui_type === UiType.POLL_TEXT || ui_type === UiType.POLL_IMAGE;
  if (!isPoll && poll !== null) throw invalid('poll must be null for normal posts');

  return {
    ui_type,
    group_type,
    title: requiredText(raw.title, 'title', LIMITS.title),
    body: requiredText(raw.body, 'body', LIMITS.body),
    image,
    poll: isPoll ? validatePoll(ui_type, poll) : null,
  };
}

export function validateCreatePost(input) {
  assertAllowedFields(input, CREATE_FIELDS);
  const duration = input.duration ?? '24h';
  if (!Object.hasOwn(DURATIONS_MS, duration)) {
    throw invalid(`duration must be one of: ${Object.keys(DURATIONS_MS).join(', ')}`);
  }
  return { zoneId: parseZoneId(input.zone_id), durationMs: DURATIONS_MS[duration], content: validateContent(input) };
}

/** Merges the changes onto the stored post and validates the combined content. */
export function validateUpdatePost(input, existing) {
  assertAllowedFields(input, UPDATE_FIELDS);
  const merged = Object.fromEntries(
    CONTENT_FIELDS.map(field => [field, input[field] === undefined ? existing[field] : input[field]]),
  );
  const content = validateContent(merged);
  if (input.poll === undefined && content.poll) content.poll = existing.poll;
  return content;
}
