/**
 * Saved works (C3). The only module with SQL for the saved_artworks table;
 * hooks call these functions, screens never do (C6).
 */
import { desc, eq, isNull } from 'drizzle-orm';

import type { Artwork } from '@/api/museum';
import { db } from './client';
import { savedArtworks, type SavedArtworkRow } from './schema';

// ---------- queries for useLiveQuery (re-run automatically on change) ----------

/** Newest first: the work you just saved is at the top. */
export const savedListQuery = () => db.select().from(savedArtworks).orderBy(desc(savedArtworks.savedAt));

/** Only the ids: enough for the Search list to know which cards are saved. */
export const savedIdsQuery = () => db.select({ id: savedArtworks.id }).from(savedArtworks);

// ---------- reads ----------

export function getSaved(id: number): SavedArtworkRow | undefined {
  return db.select().from(savedArtworks).where(eq(savedArtworks.id, id)).get();
}

export function listSavedIds(): number[] {
  return db.select({ id: savedArtworks.id }).from(savedArtworks).all().map((r) => r.id);
}

/** Saved works whose picture is not on the phone yet (saved while offline, or the copy failed). */
export function listMissingPictures(): SavedArtworkRow[] {
  return db.select().from(savedArtworks).where(isNull(savedArtworks.localImageUri)).all();
}

// ---------- writes ----------

/** A copy of what the card shows, so the Saved tab opens without a network. */
export function insertSaved(artwork: Artwork, savedAt = new Date()): void {
  db.insert(savedArtworks)
    .values({
      id: artwork.id,
      title: artwork.title,
      creator: artwork.creator,
      culture: artwork.culture,
      date: artwork.date,
      imageUrl: artwork.image?.url ?? null,
      imageWidth: artwork.image?.width ?? null,
      imageHeight: artwork.image?.height ?? null,
      imageBytes: artwork.image?.bytes ?? null,
      localImageUri: null,
      savedAt,
    })
    // A double tap on Save must not crash on the primary key (break-it test).
    .onConflictDoNothing()
    .run();
}

export function setLocalImage(id: number, uri: string | null): void {
  db.update(savedArtworks).set({ localImageUri: uri }).where(eq(savedArtworks.id, id)).run();
}

/** Removes the row and returns it, so the caller can offer Undo. */
export function deleteSaved(id: number): SavedArtworkRow | undefined {
  const row = getSaved(id);
  if (row) db.delete(savedArtworks).where(eq(savedArtworks.id, id)).run();
  return row;
}

/** Undo: put the exact row back, with its original save time and picture file. */
export function restoreSaved(row: SavedArtworkRow): void {
  db.insert(savedArtworks).values(row).onConflictDoNothing().run();
}

// ---------- row → app shape ----------

export function rowToArtwork(row: SavedArtworkRow): Artwork {
  const width = row.imageWidth ?? 0;
  const height = row.imageHeight ?? 0;
  return {
    id: row.id,
    title: row.title,
    creator: row.creator,
    culture: row.culture,
    date: row.date,
    image: row.imageUrl
      ? {
          url: row.imageUrl,
          width,
          height,
          aspectRatio: width > 0 && height > 0 ? width / height : 1,
          bytes: row.imageBytes,
        }
      : null,
  };
}
