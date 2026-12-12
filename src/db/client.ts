import { drizzle } from 'drizzle-orm/expo-sqlite';
import { openDatabaseSync } from 'expo-sqlite';

import * as schema from './schema';

/**
 * The app's one SQLite database (expo-sqlite works in Expo Go).
 * enableChangeListener lets Drizzle's useLiveQuery re-run a query whenever its
 * table changes — the Observer pattern: the Saved screen and every Save button
 * update by themselves after an insert or delete.
 *
 * Phones open the database synchronously. The web build is in client.web.ts.
 */
export const sqlite = openDatabaseSync('pocket-gallery.db', { enableChangeListener: true });

export const db = drizzle(sqlite, { schema });

/** Resolves when the database can be used. On phones it already can. */
export const databaseOpened: Promise<void> = Promise.resolve();
