/** Settings (C5): one row with id 1. Writing comes with the Settings tab. */
import { db } from "./client";
import { settings } from "./schema";

export type StoredSettings = { highContrast: boolean; dataSaver: boolean };

/** Read at start-up, synchronously, so the first frame already has the right contrast. */
export function readSettings(defaults: StoredSettings): StoredSettings {
  const row = db.select().from(settings).get();
  return row
    ? { highContrast: row.highContrast, dataSaver: row.dataSaver }
    : defaults;
}
