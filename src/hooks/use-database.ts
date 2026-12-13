import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
import { useEffect, useState } from 'react';

import { databaseOpened, db } from '@/db/client';
import { removeOrphanPictures } from '@/db/picture-store';
import { listSavedIds } from '@/db/saved-repo';
import migrations from '../../drizzle/migrations';

/** Step 1: the database is open. Instant on phones; in a browser the SQLite worker has to load first. */
export function useDatabaseOpened(): { opened: boolean; failed: boolean } {
  const [state, setState] = useState({ opened: false, failed: false });
  useEffect(() => {
    let active = true;
    databaseOpened
      .then(() => active && setState({ opened: true, failed: false }))
      .catch(() => active && setState({ opened: false, failed: true }));
    return () => {
      active = false;
    };
  }, []);
  return state;
}

/**
 * Step 2: bring the schema up to date (Drizzle migrations). Only call this once
 * the database is open (DatabaseGate renders the component using it after step 1).
 * Until it is ready nothing reads the database, so the app shows a short
 * "Opening…" state instead of crashing on a missing table.
 */
export function useDatabaseReady(): { ready: boolean; failed: boolean } {
  const { success, error } = useMigrations(db, migrations);

  useEffect(() => {
    // Tidy up picture files left behind if the app was closed during an Undo window.
    if (success) removeOrphanPictures(listSavedIds());
  }, [success]);

  return { ready: success, failed: error !== undefined };
}
