// Seeds zones ({ _id, name, label, active }) and one empty feed per zone.
// Dry run by default; pass --apply to write to the configured database.
// --apply also upgrades older databases: renames zone_feeds to feeds and removes hex_id.
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { parseZoneId } from '../src/common/validators.js';
import { Feed } from '../src/modules/feeds/feeds.model.js';

const ZONE_FIELDS = ['_id', 'name', 'label', 'active'];

// Default to zones.json next to this script, whichever folder the script is run from.
const file = process.argv.find(arg => arg.startsWith('--file='))?.slice('--file='.length)
  ?? fileURLToPath(new URL('./zones.json', import.meta.url));
const zones = JSON.parse(await readFile(file, 'utf8'));
if (!Array.isArray(zones) || zones.length === 0) throw new Error('Seed file must be a non-empty array');

const seen = new Set();
for (const zone of zones) {
  parseZoneId(zone._id);
  const fields = Object.keys(zone);
  const valid = fields.length === ZONE_FIELDS.length
    && ZONE_FIELDS.every(field => fields.includes(field))
    && typeof zone.name === 'string' && zone.name.trim()
    && typeof zone.label === 'string' && zone.label.trim()
    && typeof zone.active === 'boolean';
  if (!valid || seen.has(zone._id)) {
    throw new Error(`Zone ${zone._id} must have exactly ${ZONE_FIELDS.join(', ')} and a unique _id`);
  }
  seen.add(zone._id);
}

/** Renames the old zone_feeds collection to feeds, keeping existing feed documents. */
async function renameLegacyFeeds(db) {
  const names = (await db.listCollections({}, { nameOnly: true }).toArray()).map(c => c.name);
  if (!names.includes('zone_feeds')) return false;
  if (names.includes('feeds')) {
    throw new Error('Both zone_feeds and feeds exist; merge or remove one before seeding');
  }
  await db.collection('zone_feeds').rename('feeds');
  return true;
}

if (!process.argv.includes('--apply')) {
  console.log(JSON.stringify({ dry_run: true, zones: zones.map(zone => zone._id) }));
} else {
  // Imported here so a dry run works without database settings.
  const { connectDB, closeDB } = await import('../src/db.js');
  const db = await connectDB();
  try {
    // Must run before the feed upserts below, which would otherwise create an empty feeds collection.
    const renamed = await renameLegacyFeeds(db);
    const zonesCleaned = await db.collection('zones').updateMany({ hex_id: { $exists: true } }, { $unset: { hex_id: '' } });
    const feedsCleaned = await db.collection('feeds').updateMany({ hex_id: { $exists: true } }, { $unset: { hex_id: '' } });

    await db.collection('posts').createIndex({ zone_id: 1, _id: -1 });
    await db.collection('posts').createIndex({ expiration: 1 }, { expireAfterSeconds: 604_800 });

    for (const zone of zones) {
      // The seed file is the source of truth for each zone's name, label and active flag.
      await db.collection('zones').updateOne(
        { _id: zone._id },
        { $set: { name: zone.name, label: zone.label, active: zone.active } },
        { upsert: true },
      );
      // Existing feeds keep their post ids.
      const feed = new Feed({ zone_id: zone._id }).toDocument();
      await db.collection('feeds').updateOne({ _id: zone._id }, { $setOnInsert: feed }, { upsert: true });
    }

    console.log(JSON.stringify({
      zones_seeded: zones.length,
      renamed_zone_feeds: renamed,
      hex_id_removed: { zones: zonesCleaned.modifiedCount, feeds: feedsCleaned.modifiedCount },
    }));
  } finally {
    await closeDB();
  }
}
