# Feed API

A feed is a named list of posts. Base path: `/feed`. A feed is created the first time a post is added to it.

## Add a post to a feed

`POST /feed`

| Field | Required | Notes |
| --- | --- | --- |
| `feed_id` | yes | Any non-empty string. Identifies the feed |
| `post_id` | yes | Id of an existing post (see `/posts`) |

```bash
curl -X POST http://localhost:3000/feed \
  -H "Content-Type: application/json" \
  -d '{ "feed_id": "feed-1", "post_id": "<post_id>" }'
```

Responses:
- `201` `{ "feed_id": "feed-1", "post_id": "..." }`. Adding the same post again changes nothing.
- `400` missing `feed_id` or invalid `post_id`
- `404` the post doesn't exist

## Get a feed

`GET /feed/:id`

Returns the whole feed with the full post documents, newest first.

```bash
curl http://localhost:3000/feed/feed-1
```

Responses:
- `200` `{ "feed_id": "feed-1", "posts": [ ... ] }`
- `404` the feed doesn't exist

## Get a feed page

`GET /feed/:id/page?limit=20&cursor=<next_cursor>`

Returns complete post documents in pages, newest first. Posts with the same
creation time are ordered by post ID descending. The existing whole-feed
endpoint is unchanged.

| Parameter | Required | Notes |
| --- | --- | --- |
| `limit` | no | Integer from 1 to 50; defaults to 20 |
| `cursor` | no | Use `next_cursor` from the previous page; omit for the first page |

```bash
# First page
curl 'http://localhost:3000/feed/feed-1/page?limit=20'

# Next page: replace <next_cursor> with the value returned above
curl --get 'http://localhost:3000/feed/feed-1/page' \
  --data-urlencode 'limit=20' \
  --data-urlencode 'cursor=<next_cursor>'
```

Response shape:

```json
{
  "feed_id": "feed-1",
  "posts": [],
  "next_cursor": null,
  "has_more": false
}
```

`posts` contains up to `limit` post objects. When `has_more` is true, use
`next_cursor` to request the next page of the same feed. Empty feeds and pages
past the end return an empty array, `next_cursor: null`, and `has_more: false`.
Newer posts added while scrolling appear when you refresh the first page.
Pages reflect current feed membership, not a frozen snapshot.

Responses:
- `200` the feed page
- `400` invalid limit or cursor
- `404` the feed doesn't exist

Pagination limits the post query to `limit + 1` documents to detect another page.
The feed's post ID array is still loaded. Expiration cleanup is separate; this
endpoint does not remove expired posts.
