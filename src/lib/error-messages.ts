import type { ApiErrorKind } from '@/api/errors';

export type FriendlyError = {
  /** Short headline, read first by the screen reader. */
  title: string;
  /** What happened and what the user can do — never technical. */
  message: string;
};

/**
 * D9 "Errors are the system's problem": every message says what happened in
 * plain words, does not blame the user, and points to a way out. The way out
 * is the button next to it ("Try again"), and for offline: the Saved tab.
 */
const MESSAGES: Record<Exclude<ApiErrorKind, 'cancelled'>, FriendlyError> = {
  offline: {
    title: 'No connection',
    message:
      'The app cannot reach the museum right now. Check that mobile data or Wi-Fi is on, then try again.',
  },
  timeout: {
    title: 'The museum is not answering',
    message: 'The connection is very slow at the moment. Try again in a little while.',
  },
  server: {
    title: 'The museum’s service has a problem',
    message: 'This is not your fault. Please try again in a few minutes.',
  },
  'not-found': {
    title: 'Artwork not found',
    message: 'This work is no longer in the museum’s open collection.',
  },
  'bad-data': {
    title: 'Something went wrong',
    message: 'The app could not read the museum’s answer. Please try again.',
  },
};

export function friendlyError(kind: ApiErrorKind): FriendlyError {
  // 'cancelled' never reaches the UI; map it defensively anyway.
  return MESSAGES[kind === 'cancelled' ? 'bad-data' : kind];
}
