/** E3 Continue: the last search and its results survive a restart. */
import type { Artwork } from '@/api/museum';
import { db } from './client';
import { lastSearch } from './schema';

const ROW_ID = 1;

/**
 * Cap what we keep. Five pages is far more than anyone scrolls on a bus, and
 * keeps the row small (each item is ~0.5 KB of JSON).
 */
export const MAX_STORED_RESULTS = 100;

export type StoredSearch = { query: string; total: number; items: Artwork[]; savedAt: Date };

export function readLastSearch(): StoredSearch | null {
  const row = db.select().from(lastSearch).get();
  if (!row || !Array.isArray(row.items)) return null;
  return { query: row.query, total: row.total, items: row.items, savedAt: row.savedAt };
}

export function writeLastSearch(query: string, total: number, items: Artwork[]): void {
  const value = { query, total, items: items.slice(0, MAX_STORED_RESULTS), savedAt: new Date() };
  db.insert(lastSearch)
    .values({ id: ROW_ID, ...value })
    .onConflictDoUpdate({ target: lastSearch.id, set: value })
    .run();
}

/** The user emptied the search field: next time the app starts fresh, as they left it. */
export function clearLastSearch(): void {
  db.delete(lastSearch).run();
}
