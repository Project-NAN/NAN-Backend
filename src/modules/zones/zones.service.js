import { notFound } from '../../common/errors.js';
import { parseZoneId } from '../../common/validators.js';

export function createZonesService({ repository }) {
  return {
    /** Returns the active zone for a client-supplied zone id, or throws 400/404. */
    async requireActive(zoneIdValue) {
      const zone = await repository.findActive(parseZoneId(zoneIdValue));
      if (!zone) throw notFound('Zone not found');
      return zone;
    },
  };
}
