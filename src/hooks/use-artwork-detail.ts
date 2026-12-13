import { useEffect, useState } from 'react';

import { errorKindOf, isCancelled, type ApiErrorKind } from '@/api/errors';
import { getArtwork, isArtworkDetail, peekArtwork, type Artwork, type ArtworkDetail } from '@/api/museum';
import { getSaved, rowToArtwork, saveDetails } from '@/db/saved-repo';

export type DetailState =
  /** `preview` = what is already known (search result or saved card): title, artist, picture. */
  | { status: 'loading'; preview: Artwork | null; localImageUri: string | null }
  | { status: 'success'; artwork: ArtworkDetail; localImageUri: string | null; fromSaved: boolean }
  | { status: 'error'; error: ApiErrorKind; preview: Artwork | null; localImageUri: string | null };

function readSavedCopy(id: number) {
  try {
    const row = getSaved(id);
    return row ? { artwork: rowToArtwork(row), localImageUri: row.localImageUri } : null;
  } catch {
    return null; // the database is optional for viewing: fall back to the network
  }
}

function initialState(id: number, valid: boolean): DetailState {
  if (!valid) return { status: 'error', error: 'not-found', preview: null, localImageUri: null };
  const saved = readSavedCopy(id);
  const localImageUri = saved?.localImageUri ?? null;
  // A complete saved copy: no request at all.
  if (saved && isArtworkDetail(saved.artwork)) return { status: 'success', artwork: saved.artwork, localImageUri, fromSaved: true };
  const seen = peekArtwork(id);
  // Already fetched in this session (e.g. the comfort view opened from the detail screen).
  if (seen && isArtworkDetail(seen)) return { status: 'success', artwork: seen, localImageUri, fromSaved: false };
  return { status: 'loading', preview: saved?.artwork ?? seen ?? null, localImageUri };
}

/** A work saved from a result card gets its missing facts stored as soon as they arrive. */
function completeSavedCopy(artwork: ArtworkDetail) {
  try {
    if (getSaved(artwork.id)) saveDetails(artwork);
  } catch {
    // Not storing them only means another request next time; never fail the screen for it.
  }
}

/**
 * ViewModel for the detail screen and the comfort view.
 *
 * D12 "what is stored, what is fetched":
 *  - a saved, complete work is read from SQLite and NOT fetched again: it opens
 *    on a bus with no coverage, and costs no data;
 *  - a work already fetched in this session is taken from memory;
 *  - any other work (also one saved from a result card whose facts are not
 *    stored yet) shows title and picture at once, then fetches the other facts.
 */
export function useArtworkDetail(id: number) {
  const valid = Number.isInteger(id) && id > 0;
  const [state, setState] = useState<DetailState>(() => initialState(id, valid));
  const [needsFetch] = useState(() => state.status === 'loading');
  const [attempt, setAttempt] = useState(0);
  const localImageUri = state.localImageUri;

  useEffect(() => {
    if (!valid || (!needsFetch && attempt === 0)) return;
    const controller = new AbortController();
    getArtwork(id, controller.signal)
      .then((artwork) => {
        completeSavedCopy(artwork);
        setState({ status: 'success', artwork, localImageUri, fromSaved: false });
      })
      .catch((error: unknown) => {
        if (!isCancelled(error)) {
          setState({ status: 'error', error: errorKindOf(error), preview: peekArtwork(id) ?? readSavedCopy(id)?.artwork ?? null, localImageUri });
        }
      });
    // Leaving the screen before the answer arrives cancels the request (C8).
    return () => controller.abort();
    // localImageUri only travels along; a new picture file must not start a new request.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, valid, needsFetch, attempt]);

  return {
    state,
    retry: () => {
      setState({ status: 'loading', preview: peekArtwork(id) ?? readSavedCopy(id)?.artwork ?? null, localImageUri });
      setAttempt((n) => n + 1);
    },
  };
}
