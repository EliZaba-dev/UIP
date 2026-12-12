/**
 * Height of the bottom tab bar. It grows with the phone's font size so the
 * tab words never get cut off (D10), plus the system's bottom inset.
 */
export function tabBarHeight(fontScale: number, bottomInset: number): number {
  return Math.round(44 + 18 * Math.min(fontScale, 2)) + bottomInset;
}
