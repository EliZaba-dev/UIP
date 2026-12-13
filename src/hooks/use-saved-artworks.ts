import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { useMemo } from 'react';

import { getArtwork, isArtworkDetail, type Artwork, type ArtworkDetail } from '@/api/museum';
import { deletePicture, storePicture } from '@/db/picture-store';
import {
  deleteSaved,
  getSaved,
  insertSaved,
  listMissingDetails,
  listMissingPictures,
  restoreSaved,
  rowToArtwork,
  saveDetails,
  savedIdsQuery,
  savedListQuery,
  setLocalImage,
} from '@/db/saved-repo';
import { useToast } from '@/hooks/use-toast';

/**
 * The saved list, kept up to date by Drizzle's live query (Observer pattern):
 * a save on the Search tab or an Undo appears here without any refresh code.
 */
export function useSavedList() {
  const { data, error, updatedAt } = useLiveQuery(savedListQuery());
  // The screen gets app shapes, never database rows (MVVM: the View does not know the Model).
  const items = (data ?? []).map((row) => ({ artwork: rowToArtwork(row), localImageUri: row.localImageUri }));
  return { items, loading: updatedAt === undefined && !error, failed: !!error };
}

/** Ids of all saved works, live: drives the Save / Remove button on every result card. */
export function useSavedIds(): ReadonlySet<number> {
  const { data } = useLiveQuery(savedIdsQuery());
  return useMemo(() => new Set((data ?? []).map((row) => row.id)), [data]);
}

// Pictures being copied right now. Saving and the Saved tab's retry can both
// ask for the same picture; it must be downloaded only once (Mikko's data).
const inFlight = new Set<number>();

/** Copies the picture to the phone in the background; the save itself is already done. */
async function keepPictureOffline(id: number, url: string) {
  if (inFlight.has(id)) return;
  inFlight.add(id);
  try {
    const uri = await storePicture(id, url);
    // Removed again while the picture was downloading? Then do not keep the file.
    if (getSaved(id)) setLocalImage(id, uri);
    else deletePicture(id);
  } catch {
    // No network right now: the work is saved anyway, and the picture is
    // fetched later by retryMissingPictures() when the Saved tab is opened online.
  } finally {
    inFlight.delete(id);
  }
}

// Same idea for the facts of works saved from a result card.
const detailsInFlight = new Set<number>();

/** Fetches every fact of a work saved from a result card, so its detail opens offline later. */
async function keepDetailsOffline(id: number) {
  if (detailsInFlight.has(id)) return;
  detailsInFlight.add(id);
  try {
    const detail = await getArtwork(id);
    saveDetails(detail); // does nothing if the work was removed meanwhile
  } catch {
    // No network: completed later by completeSavedCopies().
  } finally {
    detailsInFlight.delete(id);
  }
}

/** Completes the copies of works saved offline: their picture file and their facts. */
export async function completeSavedCopies() {
  let rows;
  let missingDetails;
  try {
    rows = listMissingPictures();
    missingDetails = listMissingDetails();
  } catch {
    return;
  }
  for (const id of missingDetails) await keepDetailsOffline(id);
  for (const row of rows) {
    if (row.imageUrl) await keepPictureOffline(row.id, row.imageUrl);
  }
}

/**
 * Save and Remove (C3, D6). Remove happens at once and offers Undo, instead of
 * asking "Are you sure?" first: the common case (meant it) costs one tap, and
 * a mistake costs one more tap to undo.
 */
export function useSaveActions() {
  const { show } = useToast();

  const save = (artwork: Artwork | ArtworkDetail) => {
    try {
      // Break-it test: a second fast tap arrives before the button has turned
      // into "Remove". No second toast and, above all, no second download.
      if (getSaved(artwork.id)) return;
      insertSaved(artwork);
      show({ message: `Saved “${artwork.title}”. It opens without a network too.` });
      if (artwork.image) void keepPictureOffline(artwork.id, artwork.image.url);
      if (!isArtworkDetail(artwork)) void keepDetailsOffline(artwork.id);
    } catch {
      show({ tone: 'error', message: 'This work could not be saved. Please try again.' });
    }
  };

  const remove = (id: number) => {
    let row;
    try {
      row = deleteSaved(id);
    } catch {
      show({ tone: 'error', message: 'This work could not be removed. Please try again.' });
      return;
    }
    if (!row) return; // already gone (double tap)
    const removed = row;
    show({
      message: `Removed “${removed.title}”.`,
      action: {
        label: 'Undo',
        onPress: () => {
          try {
            restoreSaved(removed);
          } catch {
            show({ tone: 'error', message: 'The work could not be put back. Please save it again.' });
          }
        },
      },
      // Undo window over: now the picture file can go, unless it was saved again meanwhile.
      onExpire: () => {
        if (!getSaved(id)) deletePicture(id);
      },
    });
  };

  return { save, remove };
}
