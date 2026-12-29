/** An empty zone feed. Only the seed script creates feeds. */
export function buildFeed(zoneId) {
  return { _id: zoneId, posts: [], updated_at: new Date() };
}
