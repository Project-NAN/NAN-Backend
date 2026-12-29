// Seeds zones ({ _id, name, label, active }) and one empty feed per zone, and creates indexes.
// Dry run by default; pass --apply to write to the configured database.
// Databases seeded by an earlier version of this branch: run scripts/migrate-zone-feeds.js first.
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { parseZoneId } from '../src/common/validators.js';
import { buildFeed } from '../src/modules/feeds/feeds.model.js';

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

if (!process.argv.includes('--apply')) {
  console.log(JSON.stringify({ dry_run: true, zones: zones.map(zone => zone._id) }));
} else {
  // Imported here so a dry run works without database settings.
  const { connectDB, closeDB } = await import('../src/db.js');
  const db = await connectDB();
  try {
    const posts = db.collection('posts');
    await posts.createIndex({ zone_id: 1, _id: -1 });
    await posts.createIndex({ 'author.id': 1, created_at: -1 });
    await posts.createIndex({ expiration: 1 }, { expireAfterSeconds: 604_800 });

    for (const zone of zones) {
      // The seed file is the source of truth for each zone's name, label and active flag.
      await db.collection('zones').updateOne(
        { _id: zone._id },
        { $set: { name: zone.name, label: zone.label, active: zone.active } },
        { upsert: true },
      );
      // Existing feeds keep their post ids.
      await db.collection('feeds').updateOne({ _id: zone._id }, { $setOnInsert: buildFeed(zone._id) }, { upsert: true });
    }

    console.log(JSON.stringify({ zones_seeded: zones.length }));
  } finally {
    await closeDB();
  }
}
