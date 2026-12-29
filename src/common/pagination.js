import { parseObjectId } from './validators.js';

export const PAGE_SIZE = 20;

/** Cursor for `_id`-descending pages; undefined on the first page. */
export function parseCursor(value) {
  return value === undefined ? undefined : parseObjectId(value, 'cursor');
}

/** `rows` must be fetched with `limit: PAGE_SIZE + 1` so the extra row signals a next page. */
export function toPage(rows, mapRow) {
  const page = rows.slice(0, PAGE_SIZE);
  return {
    posts: page.map(mapRow),
    next_cursor: rows.length > PAGE_SIZE ? page.at(-1)._id.toString() : null,
  };
}
