import { ObjectId } from 'mongodb';
import { invalid } from './errors.js';

export function parseObjectId(value, field = 'id') {
  if (typeof value !== 'string' || !/^[a-f\d]{24}$/i.test(value)) {
    throw invalid(`${field} must be a valid id`);
  }
  return new ObjectId(value);
}

export function parseZoneId(value) {
  if (typeof value !== 'string' || !/^[\w-]{1,64}$/.test(value)) {
    throw invalid('zone_id is required');
  }
  return value;
}

export function assertAllowedFields(input, allowed) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw invalid('Request body must be a JSON object');
  }
  const unexpected = Object.keys(input).filter(key => !allowed.includes(key));
  if (unexpected.length) throw invalid(`Unexpected fields: ${unexpected.join(', ')}`);
}

export function isHttpUrl(value) {
  if (typeof value !== 'string') return false;
  try {
    return ['http:', 'https:'].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}
