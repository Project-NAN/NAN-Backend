// One-off upgrade for databases seeded by an earlier version of this branch:
// renames zone_feeds to feeds and removes hex_id from zones and feeds.
// Dry run by default; pass --apply to write to the configured database.
const apply = process.argv.includes('--apply');
const { connectDB, closeDB } = await import('../src/db.js');
const db = await connectDB();
try {
  const names = (await db.listCollections({}, { nameOnly: true }).toArray()).map(c => c.name);
  const rename = names.includes('zone_feeds');
  if (rename && names.includes('feeds')) {
    throw new Error('Both zone_feeds and feeds exist; merge or remove one first');
  }
  const feedsName = rename ? 'zone_feeds' : 'feeds';
  const withHexId = { hex_id: { $exists: true } };
  const pending = {
    rename_zone_feeds: rename,
    hex_id: {
      zones: await db.collection('zones').countDocuments(withHexId),
      feeds: await db.collection(feedsName).countDocuments(withHexId),
    },
  };

  if (apply) {
    if (rename) await db.collection('zone_feeds').rename('feeds');
    await db.collection('zones').updateMany(withHexId, { $unset: { hex_id: '' } });
    await db.collection('feeds').updateMany(withHexId, { $unset: { hex_id: '' } });
  }
  console.log(JSON.stringify({ dry_run: !apply, ...pending }));
} finally {
  await closeDB();
}
