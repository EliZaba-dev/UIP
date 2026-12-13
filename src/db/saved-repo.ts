/**
 * Saved works (C3). The only module with SQL for the saved_artworks table;
 * hooks call these functions, screens never do (C6).
 */
import { desc, eq, isNull } from 'drizzle-orm';

import { isArtworkDetail, type Artwork, type ArtworkDetail } from '@/api/museum';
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

/** Saved works that still have only the card's facts (saved from a result card while offline). */
export function listMissingDetails(): number[] {
  return db
    .select({ id: savedArtworks.id })
    .from(savedArtworks)
    .where(eq(savedArtworks.detailsSaved, false))
    .all()
    .map((r) => r.id);
}

// ---------- writes ----------

function detailColumns(d: ArtworkDetail) {
  return {
    detailsSaved: true,
    type: d.type,
    technique: d.technique,
    department: d.department,
    measurements: d.measurements,
    location: d.location,
    creditLine: d.creditLine,
    description: d.description,
    webUrl: d.webUrl,
    accessionNumber: d.accessionNumber,
  };
}

/**
 * A copy of the work, so it opens without a network. From the detail screen
 * it is complete at once; from a result card only the card's facts are known,
 * and saveDetails() completes it later.
 */
export function insertSaved(artwork: Artwork | ArtworkDetail, savedAt = new Date()): void {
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
      ...(isArtworkDetail(artwork) ? detailColumns(artwork) : { detailsSaved: false }),
      savedAt,
    })
    // A double tap on Save must not crash on the primary key (break-it test).
    .onConflictDoNothing()
    .run();
}

/** Completes a saved copy with every fact. Does nothing if the work is not saved. */
export function saveDetails(detail: ArtworkDetail): void {
  db.update(savedArtworks).set(detailColumns(detail)).where(eq(savedArtworks.id, detail.id)).run();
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

/** A complete copy becomes an ArtworkDetail; an incomplete one only an Artwork (the card's facts). */
export function rowToArtwork(row: SavedArtworkRow): Artwork | ArtworkDetail {
  const card = rowToCard(row);
  if (!row.detailsSaved) return card;
  return {
    ...card,
    type: row.type,
    technique: row.technique,
    department: row.department,
    measurements: row.measurements,
    location: row.location,
    creditLine: row.creditLine,
    description: row.description,
    webUrl: row.webUrl,
    accessionNumber: row.accessionNumber,
  };
}

function rowToCard(row: SavedArtworkRow): Artwork {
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
