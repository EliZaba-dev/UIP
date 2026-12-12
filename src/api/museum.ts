import { clean } from "@/lib/text";
import { getJson } from "./http";

/**
 * api/museum.ts: the only file that knows the Cleveland Museum of Art API.
 * Screens never see the raw JSON, only the `Artwork` shape below (C6, MVVM model layer).
 */
const BASE = "https://openaccess-api.clevelandart.org/api/artworks/";

/** Shown in the app wherever museum data appears (C8: the data source is shown). */
export const DATA_SOURCE = {
  name: "Cleveland Museum of Art Open Access",
  licence: "CC0",
  url: "https://openaccess-api.clevelandart.org/",
} as const;

/**
 * D4: 20 per page. With `fields=` one page of JSON is ~21 KB; the cost that
 * matters is the pictures (~300 KB each), which load lazily as rows scroll
 * into view, or only on tap when the data saver is on.
 */
export const SEARCH_PAGE_SIZE = 20;

// Ask only for the fields we show. The full record is ~3x larger (C8, Mikko's data plan).
const LIST_FIELDS = "id,title,creators,culture,creation_date,images";

// ---------- raw API shapes (only the fields we read; everything may be missing) ----------

type ApiImage = {
  url?: string | null;
  width?: string | null;
  height?: string | null;
  filesize?: string | null;
};

type ApiArtwork = {
  id: number;
  title?: string | null;
  creators?: { description?: string | null }[] | null; // often an empty list
  culture?: (string | null)[] | null;
  creation_date?: string | null;
  images?: { web?: ApiImage | null } | null;
};

export type ArtworkImage = {
  url: string;
  width: number;
  height: number;
  /** width / height, never NaN: falls back to 1 (square) when the API sizes are missing. */
  aspectRatio: number;
  /** File size of the web JPEG, for the data saver ("Show picture · 268 KB"). */
  bytes: number | null;
};

export type Artwork = {
  id: number;
  title: string;
  creator: string | null;
  culture: string | null;
  date: string | null;
  image: ArtworkImage | null;
};

export type SearchPage = { total: number; items: Artwork[] };

// ---------- mapping (exported for unit tests) ----------

function toNumber(value: string | null | undefined): number {
  const n = Number(value); // the API sends width/height as text
  return Number.isFinite(n) && n > 0 ? n : 0;
}

export function toImage(web: ApiImage | null | undefined): ArtworkImage | null {
  const url = clean(web?.url ?? null);
  if (!web || !url) return null; // some works have no picture (D5)
  const width = toNumber(web.width);
  const height = toNumber(web.height);
  const bytes = toNumber(web.filesize);
  return {
    url,
    width,
    height,
    aspectRatio: width > 0 && height > 0 ? width / height : 1,
    bytes: bytes > 0 ? bytes : null,
  };
}

export function toArtwork(a: ApiArtwork): Artwork {
  return {
    id: a.id,
    title: clean(a.title) ?? "Untitled",
    creator: clean(a.creators?.[0]?.description ?? null),
    culture: clean(a.culture?.[0] ?? null),
    date: clean(a.creation_date),
    image: toImage(a.images?.web),
  };
}

// ---------- requests ----------

export function buildSearchUrl(
  query: string,
  skip: number,
  limit: number,
): string {
  return (
    BASE +
    "?q=" +
    encodeURIComponent(query.trim()) +
    "&has_image=1&cc0=1" +
    "&skip=" +
    skip +
    "&limit=" +
    limit + // always send limit: without it the API returns up to 1000 records
    "&fields=" +
    LIST_FIELDS
  );
}

/** searchArtworks("cat", 0) → { total, items } */
export async function searchArtworks(
  query: string,
  skip: number,
  limit: number = SEARCH_PAGE_SIZE,
  signal?: AbortSignal,
): Promise<SearchPage> {
  const json = await getJson<{
    info?: { total?: number };
    data?: ApiArtwork[];
  }>(buildSearchUrl(query, skip, limit), signal);
  const items = (json.data ?? [])
    .filter((a) => typeof a?.id === "number")
    .map(toArtwork);
  return { total: json.info?.total ?? items.length, items };
}
