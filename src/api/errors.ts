/**
 * Every way a request to the museum can fail, as a small closed set.
 *
 * Screens never show `error.message` (C4: no raw error text). They only get a
 * `kind`, and `src/lib/error-messages.ts` turns the kind into words a person
 * understands plus a way to recover (D9).
 */
export type ApiErrorKind =
  | 'offline' // no network, DNS failure, connection dropped
  | 'timeout' // the server did not answer in time
  | 'server' // the museum answered with a 5xx / unexpected status
  | 'not-found' // 404: the artwork does not exist (any more)
  | 'bad-data' // the answer was not the JSON we expected
  | 'cancelled'; // we aborted it ourselves (a newer search replaced it)

export class ApiError extends Error {
  readonly kind: ApiErrorKind;
  /** Original error or HTTP status, for debugging only. Never shown to the user. */
  readonly detail: unknown;

  constructor(kind: ApiErrorKind, detail?: unknown) {
    super(`Museum API error: ${kind}`);
    this.name = 'ApiError';
    this.kind = kind;
    this.detail = detail;
  }
}

/** Cancelled requests are not errors for the user: the hooks simply ignore them. */
export function isCancelled(error: unknown): boolean {
  return error instanceof ApiError && error.kind === 'cancelled';
}

/** Anything unexpected (a bug, a thrown string…) is reported as 'bad-data', never raw. */
export function errorKindOf(error: unknown): ApiErrorKind {
  return error instanceof ApiError ? error.kind : 'bad-data';
}
