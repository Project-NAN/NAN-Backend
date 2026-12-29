import { createZonesRepository } from './zones.repository.js';
import { createZonesService } from './zones.service.js';

/** Zones are read-only at runtime; only scripts/seed-zones.js writes them. */
export function createZonesModule({ db }) {
  return createZonesService({ repository: createZonesRepository(db) });
}
