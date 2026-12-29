/** HTTP client the posts module uses to call the feeds API. */
export function createFeedsClient({ baseUrl, timeoutMs = 5000, attempts = 3, fetchImpl = fetch }) {
  return {
    async addPost(zoneId, postId) {
      for (let attempt = 1; attempt <= attempts; attempt++) {
        try {
          const response = await fetchImpl(new URL(`/feeds/${encodeURIComponent(zoneId)}/posts`, baseUrl()), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ post_id: postId }),
            signal: AbortSignal.timeout(timeoutMs),
          });
          if (response.ok) return await response.json();
          if (response.status < 500) break; // Client errors are not retried
        } catch {
          // Network failure or timeout: retry
        }
        if (attempt < attempts) await new Promise(resolve => setTimeout(resolve, 100 * attempt));
      }
      throw new Error('Feeds API request failed');
    },
  };
}
