import { useMemo } from 'react';
import { useColorScheme, useWindowDimensions } from 'react-native';

import { getTheme, LARGE_TEXT_SCALE, type Theme } from '@/constants/theme';
import { useSettings } from '@/hooks/use-settings';

/**
 * The "style" end of control → state → style: the palette depends on the
 * phone's light/dark mode AND on the app's high-contrast setting.
 */
export function useTheme(): Theme {
  const scheme = useColorScheme();
  const { settings } = useSettings();
  const dark = scheme === 'dark';
  return useMemo(() => getTheme(dark, settings.highContrast), [dark, settings.highContrast]);
}

/**
 * True when the phone's font size is so large that side-by-side layouts
 * (picture next to text, label next to value) would squeeze the words into a
 * narrow column. Components then stack vertically instead (D10).
 */
export function useLargeText(): boolean {
  const { fontScale } = useWindowDimensions();
  return fontScale >= LARGE_TEXT_SCALE;
}
