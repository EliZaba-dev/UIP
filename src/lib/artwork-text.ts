import type { Artwork } from '@/api/museum';

/**
 * D5: the creators list is often empty. Instead of a blank line we fall back
 * to the culture ("Egypt, Ptolemaic dynasty"), and only then say it plainly.
 */
export function creatorLine(artwork: Pick<Artwork, 'creator' | 'culture'>): string {
  return artwork.creator ?? artwork.culture ?? 'Artist unknown';
}

/**
 * D10: the API has no alt text, so we decide what TalkBack says for a picture:
 * what it is, who made it, and when, the same facts a sighted user sees next to it.
 *   "Picture: Cat and Butterfly, by Min Zhen (Chinese, 1730–after 1788), 1788"
 */
export function pictureLabel(artwork: Pick<Artwork, 'title' | 'creator' | 'culture' | 'date'>): string {
  const by = artwork.creator ? `, by ${artwork.creator}` : artwork.culture ? `, ${artwork.culture}` : '';
  const when = artwork.date ? `, ${artwork.date}` : '';
  return `Picture: ${artwork.title}${by}${when}`;
}

/** What TalkBack reads for a whole result card, in the same order as on screen. */
export function cardLabel(artwork: Pick<Artwork, 'title' | 'creator' | 'culture' | 'date'>): string {
  return [artwork.title, creatorLine(artwork), artwork.date].filter(Boolean).join('. ');
}
