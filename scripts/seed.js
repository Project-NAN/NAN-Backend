import { randomUUID } from 'node:crypto';

const baseUrl = process.env.API_BASE_URL || 'http://localhost:3000';

async function post(path, body) {
  const response = await fetch(new URL(path, baseUrl), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(15000),
  });
  if (response.status !== 201) {
    throw new Error(`POST ${path} failed (${response.status}): ${await response.text()}`);
  }
  return response.json();
}

async function seed() {
  const runId = randomUUID();
  const users = [];
  const feeds = Array.from({ length: 4 }, (_, i) => ({
    feed_id: `seed-${runId}-feed-${i + 1}`,
    post_count: 0,
  }));
  const groupTypes = ['ask', 'find', 'do'];

  console.log(`Seeding ${baseUrl} (run ${runId})`);

  for (let i = 0; i < 9; i++) {
    const user = await post('/users', {
      name: `Seed user ${i + 1}`,
      email: `seed-${runId}-user-${i + 1}@example.invalid`,
    });
    users.push(user);
  }

  console.log('Created 9 users. Creating posts and adding them to feeds...');

  for (let i = 0; i < 50; i++) {
    const feedIndex = i % feeds.length;
    const feed = feeds[feedIndex];
    const created = await post('/posts', {
      author: users[i % users.length]._id,
      group_type: groupTypes[i % groupTypes.length],
      zone_id: `seed-zone-${feedIndex + 1}`,
      cluster_id: 'seed-cluster',
      user_location_created_at: `Seed location ${feedIndex + 1}`,
      title: `Sample post ${i + 1}`,
      body: `Sample content for post ${i + 1}, seed run ${runId}.`,
    });
    await post('/feed', { feed_id: feed.feed_id, post_id: created._id });
    feed.post_count++;
  }

  console.log(JSON.stringify({
    user_ids: users.map(user => user._id),
    post_count: 50,
    feeds,
  }, null, 2));
}

seed().catch(error => {
  console.error('Seed failed. Any records already created remain in the database.', error);
  process.exitCode = 1;
});
