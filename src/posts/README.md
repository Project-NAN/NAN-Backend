# Posts API

Create posts and read them back. Base path: `/posts`.

## Create a post

`POST /posts`

| Field | Required | Notes |
| --- | --- | --- |
| `author` | yes | Id of the user creating the post (string) |
| `group_type` | yes | `ask`, `find` or `do` |
| `zone_id` | yes | string |
| `cluster_id` | yes | string |
| `user_location_created_at` | yes | string |
| `title`, `body` | no | text |
| `image`, `video` | no | URL strings |
| `poll` | no | any JSON object |
| `expiration` | no | date, must be in the future |

At least one of `title`, `body`, `image`, `video` or `poll` must be sent.

The server sets `_id`, `created_at`, `status` (`active`), `resolved_at` and `resolved_by` (`null`). Client-supplied values for these fields are ignored.

Future replies should reference the post's `_id` using a `post_id` field in the replies collection. No separate reply reference is stored on new posts, and creating a post does not create a reply record. Existing database records are unchanged.

```bash
curl -X POST http://localhost:3000/posts \
  -H "Content-Type: application/json" \
  -d '{
    "author": "user-1",
    "group_type": "ask",
    "zone_id": "zone-1",
    "cluster_id": "cluster-1",
    "user_location_created_at": "Koramangala",
    "title": "Best biryani nearby?",
    "image": "https://example.com/image.jpg",
    "video": "https://example.com/video.mp4",
    "poll": { "options": ["Place A", "Place B"] }
  }'
```

Responses:
- `201` the created post
- `400` `{ "error": "Invalid post", "details": ["..."] }` listing every problem

## Get a post

`GET /posts/:id`

```bash
curl http://localhost:3000/posts/<post_id>
curl http://localhost:3000/posts/6b350e29ae75933bf4c6d0d8
```

Responses: `200` the post, `404` if it doesn't exist or the id is invalid.

## Get a user's posts

`GET /posts?author=<author>`

```bash
curl "http://localhost:3000/posts?author=user-1"
```

Responses: `200` an array, newest first. `400` if `author` is missing.
