import { StyleSheet } from 'react-native';

import { DATA_SOURCE } from '@/api/museum';
import { AppText } from '@/components/app-text';
import { Spacing } from '@/constants/theme';

/** C8: the data comes from the museum under CC0, and the app says so wherever it shows it. */
export function SourceNote() {
  return (
    <AppText variant="caption" tone="secondary" style={styles.note}>
      Data and pictures: {DATA_SOURCE.name} ({DATA_SOURCE.licence}, free to use).
    </AppText>
  );
}

const styles = StyleSheet.create({
  note: {
    textAlign: 'center',
    paddingVertical: Spacing.m,
  },
});
