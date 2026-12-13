/**
 * D7 Visual style — the single source of truth for colours, text sizes and spacing.
 *
 * Components never write a colour or a font size by hand; they read these tokens
 * through `useTheme()`. That gives repetition (the same look everywhere) and makes
 * the high-contrast setting a matter of swapping one palette (C5: control → state → style).
 *
 * Contrast is checked by a unit test (src/constants/__tests__/theme.test.ts):
 *   normal palettes  — text ≥ 4.5:1, borders ≥ 3:1 (WCAG AA)
 *   high contrast    — text ≥ 7:1,   borders ≥ 4.5:1 (WCAG AAA)
 * Secondary text is deliberately dark too: Raili dislikes "grey text on white",
 * so importance is shown with size and weight (hierarchy), not with pale colour.
 */

export type Palette = {
  /** Screen background. */
  background: string;
  /** Cards, inputs, header and tab bar. */
  surface: string;
  text: string;
  textSecondary: string;
  /** Outlines of cards, inputs and secondary buttons (non-text contrast ≥ 3:1). */
  border: string;
  /** Filled buttons, links, the active tab. */
  primary: string;
  /** Text and icons on top of `primary`. */
  onPrimary: string;
  /** Empty picture slot and loading placeholder. */
  placeholder: string;
  /** Offline banner. */
  bannerBackground: string;
  bannerText: string;
  /** Snackbar (success / undo messages). */
  /** Error headline. */
  danger: string;
  /** Undo bar: a dark bar on light themes and a light bar on dark ones, so it stands out. */
  toastBackground: string;
  toastText: string;
  toastAction: string;
};

const light: Palette = {
  background: "#F4F4F7",
  surface: "#FFFFFF",
  text: "#16161B",
  textSecondary: "#3E3E48",
  border: "#73737D",
  primary: "#0A4F96",
  onPrimary: "#FFFFFF",
  placeholder: "#E2E2E9",
  bannerBackground: "#FFE08A",
  bannerText: "#16161B",
  danger: "#A4161A",
  toastBackground: "#24242B",
  toastText: "#FFFFFF",
  toastAction: "#A9D0FF",
};

const lightHighContrast: Palette = {
  background: "#FFFFFF",
  surface: "#FFFFFF",
  text: "#000000",
  textSecondary: "#000000",
  border: "#000000",
  primary: "#002E6B",
  onPrimary: "#FFFFFF",
  placeholder: "#FFFFFF",
  bannerBackground: "#FFE14D",
  bannerText: "#000000",
  danger: "#7A0000",
  toastBackground: "#000000",
  toastText: "#FFFFFF",
  toastAction: "#FFE14D",
};

const dark: Palette = {
  background: "#111114",
  surface: "#1C1C21",
  text: "#F3F3F6",
  textSecondary: "#CACAD2",
  border: "#8E8E99",
  primary: "#8EC3FF",
  onPrimary: "#06203D",
  placeholder: "#2A2A31",
  bannerBackground: "#FFE08A",
  bannerText: "#16161B",
  danger: "#FFB4AB",
  toastBackground: "#F3F3F6",
  toastText: "#16161B",
  toastAction: "#0A4F96",
};

const darkHighContrast: Palette = {
  background: "#000000",
  surface: "#000000",
  text: "#FFFFFF",
  textSecondary: "#FFFFFF",
  border: "#FFFFFF",
  primary: "#FFE14D",
  onPrimary: "#000000",
  placeholder: "#000000",
  bannerBackground: "#FFE14D",
  bannerText: "#000000",
  danger: "#FF9C9C",
  toastBackground: "#FFFFFF",
  toastText: "#000000",
  toastAction: "#002E6B",
};

export const Palettes = {
  light,
  lightHighContrast,
  dark,
  darkHighContrast,
} as const;

/** 4-point spacing scale. Bigger gaps separate groups, small gaps join related items (proximity). */
export const Spacing = {
  xs: 4,
  s: 8,
  m: 12,
  l: 16,
  xl: 24,
  xxl: 32,
} as const;

export const Radius = {
  s: 6,
  m: 10,
  l: 16,
} as const;

/**
 * Minimum touch target. Android asks for 48 dp, Apple for 44 pt; we use 48 on both,
 * and primary actions are 52 dp tall — easy for Mikko's thumb on a bumpy bus.
 */
export const TouchTarget = {
  min: 48,
  primary: 52,
} as const;

/**
 * Type scale. Base body text is 17 (a bit above the platform default) and the
 * smallest text in the app is 15. All sizes scale with the phone's font setting:
 * we never set allowFontScaling={false}.
 */
export const Type = {
  title: { fontSize: 28, lineHeight: 34, fontWeight: "700" },
  heading: { fontSize: 22, lineHeight: 28, fontWeight: "700" },
  cardTitle: { fontSize: 18, lineHeight: 24, fontWeight: "700" },
  body: { fontSize: 17, lineHeight: 25, fontWeight: "400" },
  label: { fontSize: 17, lineHeight: 22, fontWeight: "700" },
  caption: { fontSize: 15, lineHeight: 21, fontWeight: "400" },
} as const;

export type TypeVariant = keyof typeof Type;

/** Widest content column, in dp. Wider windows (browsers, tablets) get side margins. */
export const MaxContentWidth = 720;

/** At or above this font scale, side-by-side layouts stack vertically (D10). */
export const LARGE_TEXT_SCALE = 1.3;

export type Theme = {
  dark: boolean;
  highContrast: boolean;
  colors: Palette;
  /** High contrast also thickens every outline, not only the colours. */
  borderWidth: number;
  /** High contrast underlines links so they do not rely on colour alone. */
  underlineLinks: boolean;
};

export function getTheme(darkMode: boolean, highContrast: boolean): Theme {
  const colors = darkMode
    ? highContrast
      ? darkHighContrast
      : dark
    : highContrast
      ? lightHighContrast
      : light;
  return {
    dark: darkMode,
    highContrast,
    colors,
    borderWidth: highContrast ? 2 : 1,
    underlineLinks: highContrast,
  };
}
