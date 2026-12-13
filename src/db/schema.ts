/**
 * db/schema.ts — what the app keeps on the phone (D12). Drizzle turns this into
 * SQL migrations (`npx drizzle-kit generate` → ./drizzle).
 *
 * Three independent tables, no relations between them:
 *   saved_artworks  C3   the user's collection, a copy so it opens offline
 *   settings        C5   one row: high contrast, data saver
 *   last_search     E3   one row: the last query and its results ("Continue")
 */
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

import type { Artwork } from '@/api/museum';

export const savedArtworks = sqliteTable('saved_artworks', {
  /** The museum's own artwork id: saving the same work twice is impossible. */
  id: integer('id').primaryKey(),
  title: text('title').notNull(),
  creator: text('creator'),
  culture: text('culture'),
  date: text('date'),
  imageUrl: text('image_url'),
  imageWidth: integer('image_width'),
  imageHeight: integer('image_height'),
  imageBytes: integer('image_bytes'),
  /** file:// copy of the picture; null until it has been stored (or if storing failed). */
  localImageUri: text('local_image_uri'),
  /**
   * A work saved from a result card has only the card's facts. The rest is
   * fetched in the background; this says whether the copy is complete yet.
   */
  detailsSaved: integer('details_saved', { mode: 'boolean' }).notNull().default(false),
  type: text('type'),
  technique: text('technique'),
  department: text('department'),
  measurements: text('measurements'),
  location: text('location'),
  creditLine: text('credit_line'),
  description: text('description'),
  webUrl: text('web_url'),
  accessionNumber: text('accession_number'),
  savedAt: integer('saved_at', { mode: 'timestamp_ms' }).notNull(),
});

export const settings = sqliteTable('settings', {
  /** Always 1: the app has exactly one settings row. */
  id: integer('id').primaryKey(),
  highContrast: integer('high_contrast', { mode: 'boolean' }).notNull().default(false),
  dataSaver: integer('data_saver', { mode: 'boolean' }).notNull().default(false),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull(),
});

export const lastSearch = sqliteTable('last_search', {
  /** Always 1: only the most recent search is remembered. */
  id: integer('id').primaryKey(),
  query: text('query').notNull(),
  total: integer('total').notNull(),
  /** The result list as JSON. It is only ever read back as a whole, so no own table. */
  items: text('items', { mode: 'json' }).$type<Artwork[]>().notNull(),
  savedAt: integer('saved_at', { mode: 'timestamp_ms' }).notNull(),
});

export type SavedArtworkRow = typeof savedArtworks.$inferSelect;
export type SettingsRow = typeof settings.$inferSelect;
export type LastSearchRow = typeof lastSearch.$inferSelect;
