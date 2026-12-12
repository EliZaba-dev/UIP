import { ApiError } from './errors';

/** Mikko dislikes endless spinners: after this long we stop and say so. */
export const REQUEST_TIMEOUT_MS = 15_000;

/**
 * GET a URL and parse the JSON answer, with a timeout and cancellation.
 *
 * - `signal` lets the caller cancel: a newer search aborts the older one (C8).
 * - The timer aborts the request when the network is too slow.
 * - Every failure is turned into an ApiError with a `kind`.
 *
 * This is the ONLY place in the app that calls `fetch` (C6).
 */
export async function getJson<T>(
  url: string,
  signal?: AbortSignal,
  timeoutMs: number = REQUEST_TIMEOUT_MS,
): Promise<T> {
  // One controller for this request. It is aborted either by the caller's
  // signal or by our timer. We link them by hand because AbortSignal.any() and
  // AbortSignal.timeout() are not reliably available in React Native.
  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);
  const onCallerAbort = () => controller.abort();
  if (signal?.aborted) controller.abort();
  else signal?.addEventListener('abort', onCallerAbort);

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (response.status === 404) throw new ApiError('not-found', 404);
    if (!response.ok) throw new ApiError('server', response.status);
    try {
      return (await response.json()) as T;
    } catch (parseError) {
      // An abort while reading the body is a cancel/timeout, not bad data.
      if (signal?.aborted || timedOut) throw parseError;
      throw new ApiError('bad-data', parseError);
    }
  } catch (error) {
    if (error instanceof ApiError) throw error;
    // Order matters: the caller's cancel wins over our own timeout.
    if (signal?.aborted) throw new ApiError('cancelled', error);
    if (timedOut) throw new ApiError('timeout', error);
    // React Native reports "no connection" as TypeError('Network request failed').
    throw new ApiError('offline', error);
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', onCallerAbort);
  }
}
