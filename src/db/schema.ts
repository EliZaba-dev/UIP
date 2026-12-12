/**
 * db/schema.ts — what the app keeps on the phone (D12). Drizzle turns this into
 * SQL migrations (`npx drizzle-kit generate` → ./drizzle).
 *
 * Two independent tables, no relations between them:
 *   settings        C5   one row: high contrast, data saver
 *   last_search     E3   one row: the last query and its results ("Continue")
 * The saved_artworks table (C3) comes with the Saved tab.
 */
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

import type { Artwork } from '@/api/museum';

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

export type SettingsRow = typeof settings.$inferSelect;
export type LastSearchRow = typeof lastSearch.$inferSelect;
