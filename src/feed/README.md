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
