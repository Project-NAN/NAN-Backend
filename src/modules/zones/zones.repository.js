export function createZonesRepository(db) {
  const zones = db.collection('zones');

  return {
    findActive: zoneId => zones.findOne({ _id: zoneId, active: true }),
  };
}
