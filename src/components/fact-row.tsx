import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Spacing } from '@/constants/theme';
import { useLargeText } from '@/hooks/use-theme';

type Props = { label: string; value: string | null | undefined };

/**
 * One fact about an artwork. C2/D5: when the museum has no value, the row is
 * not drawn at all — no "Unknown", no empty label.
 * Label and value are read as one sentence by TalkBack ("Technique: oil on canvas").
 */
export function FactRow({ label, value }: Props) {
  const large = useLargeText();
  if (!value) return null;
  return (
    <View
      style={[styles.row, large && styles.stacked]}
      accessible
      accessibilityLabel={`${label}: ${value}`}>
      <AppText variant="label" tone="secondary" style={!large && styles.label}>
        {label}
      </AppText>
      <AppText variant="body" style={styles.value}>
        {value}
      </AppText>
    </View>
  );
}

/** True when at least one of the values would render a row — used to hide empty sections. */
export function hasAnyFact(values: (string | null | undefined)[]): boolean {
  return values.some(Boolean);
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: Spacing.m,
    paddingVertical: Spacing.xs,
  },
  stacked: {
    flexDirection: 'column',
    gap: 0,
  },
  // Fixed label column = all values start on the same line (alignment).
  label: {
    width: 120,
  },
  value: {
    flex: 1,
  },
});
