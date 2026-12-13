import { router } from 'expo-router';

// Break-it test "tap buttons many times, fast": without this, two quick taps on
// a result push the same detail screen twice, and Back seems to do nothing.
const DOUBLE_TAP_MS = 600;
let lastNavigation = 0;

function once(go: () => void) {
  const now = Date.now();
  if (now - lastNavigation < DOUBLE_TAP_MS) return;
  lastNavigation = now;
  go();
}

export function openArtwork(id: number) {
  once(() => router.push({ pathname: '/artwork/[id]', params: { id: String(id) } }));
}

export function openViewer(id: number) {
  once(() => router.push({ pathname: '/viewer/[id]', params: { id: String(id) } }));
}
