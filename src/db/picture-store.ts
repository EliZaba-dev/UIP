/**
 * Copies of saved pictures on the phone (C3: saved works open without a network).
 *
 * The database stores facts; the JPEG files live in the app's document folder,
 * which the system does not clear (unlike the image cache). One file per saved
 * work: saved-pictures/<id>.jpg. Only the db layer touches these files.
 */
import { Directory, File, Paths } from 'expo-file-system';
import { Image } from 'expo-image';

const folder = new Directory(Paths.document, 'saved-pictures');

/** A download that has not finished by then is given up (and retried later). */
const DOWNLOAD_TIMEOUT_MS = 30_000;

function fileFor(id: number): File {
  return new File(folder, `${id}.jpg`);
}

/** Stores the web-size picture (~300 KB) and returns its file:// URI. Throws on failure. */
export async function storePicture(id: number, url: string): Promise<string> {
  folder.create({ idempotent: true, intermediates: true });
  const target = fileFor(id);

  // Mikko's data plan: if the picture was just viewed, expo-image already has it
  // in its disk cache. Copying that file costs no data; downloading would.
  const cachedPath = await Image.getCachePathAsync(url).catch(() => null);
  if (cachedPath) {
    const cached = new File(cachedPath.startsWith('file://') ? cachedPath : `file://${cachedPath}`);
    if (cached.exists) {
      if (target.exists) target.delete();
      await cached.copy(target);
      return target.uri;
    }
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), DOWNLOAD_TIMEOUT_MS);
  try {
    const downloaded = await File.downloadFileAsync(url, target, { idempotent: true, signal: controller.signal });
    return downloaded.uri;
  } finally {
    clearTimeout(timer);
  }
}

export function deletePicture(id: number): void {
  try {
    const file = fileFor(id);
    if (file.exists) file.delete();
  } catch {
    // A file we cannot delete only costs a little space; never crash for it.
  }
}

/** Deletes files whose saved work no longer exists (e.g. the app closed during an Undo window). */
export function removeOrphanPictures(keepIds: number[]): void {
  try {
    if (!folder.exists) return;
    const keep = new Set(keepIds.map(String));
    for (const entry of folder.list()) {
      if (entry instanceof File && !keep.has(entry.name.replace(/\.jpg$/, ''))) entry.delete();
    }
  } catch {
    // Housekeeping only.
  }
}
