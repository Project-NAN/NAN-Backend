import { parseZoneId } from '../../common/validators.js';

/** An empty zone feed. Only the seed script creates feeds. */
export class Feed {
  #zoneId;

  constructor({ zone_id }) {
    this.#zoneId = parseZoneId(zone_id);
  }

  toDocument() {
    return { _id: this.#zoneId, posts: [], updated_at: new Date() };
  }
}
