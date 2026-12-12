/**
 * Small text helpers used by the api layer when it turns raw museum JSON into
 * the shapes the app uses. Pure functions: easy to unit test.
 */

/** Trimmed text, or null when there is nothing to show (D5: missing facts stay hidden). */
export function clean(value: string | null | undefined): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.replace(/\s+/g, " ").trim();
  return trimmed.length > 0 ? trimmed : null;
}

/** "268 KB" / "1.2 MB": used by the data saver to say what a picture costs. */
export function formatBytes(bytes: number | null | undefined): string | null {
  if (typeof bytes !== "number" || !Number.isFinite(bytes) || bytes <= 0)
    return null;
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
