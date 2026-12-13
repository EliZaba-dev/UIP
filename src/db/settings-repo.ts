/** Settings (C5): one row with id 1. The only module with SQL for the settings table. */
import { db } from "./client";
import { settings } from "./schema";

export type StoredSettings = { highContrast: boolean; dataSaver: boolean };

const ROW_ID = 1;

/** Read at start-up, synchronously, so the first frame already has the right contrast. */
export function readSettings(defaults: StoredSettings): StoredSettings {
  const row = db.select().from(settings).get();
  return row
    ? { highContrast: row.highContrast, dataSaver: row.dataSaver }
    : defaults;
}

/** Insert the one row the first time, update it every time after that. */
export function writeSettings(value: StoredSettings): void {
  const now = new Date();
  db.insert(settings)
    .values({ id: ROW_ID, ...value, updatedAt: now })
    .onConflictDoUpdate({
      target: settings.id,
      set: { ...value, updatedAt: now },
    })
    .run();
}
