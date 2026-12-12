import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Radius, Spacing, TouchTarget } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export const SUGGESTIONS = ['cat', 'flowers', 'ship', 'portrait', 'winter'];

/**
 * Learnability: a first-time user (Raili) sees at once what kind of words work,
 * and can search with one tap instead of typing. Also the way out of an empty result.
 */
export function SuggestionChips({ onPick }: { onPick: (word: string) => void }) {
  const { colors, borderWidth } = useTheme();
  return (
    <View style={styles.wrap} accessibilityRole="list" accessibilityLabel="Suggested searches">
      {SUGGESTIONS.map((word) => (
        <Pressable
          key={word}
          onPress={() => onPick(word)}
          accessibilityRole="button"
          accessibilityLabel={`Search for ${word}`}
          style={({ pressed }) => [
            styles.chip,
            { borderColor: colors.primary, borderWidth: borderWidth + 1, backgroundColor: colors.surface, opacity: pressed ? 0.75 : 1 },
          ]}>
          <AppText variant="label" tone="primary">
            {word}
          </AppText>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    flexWrap: 'wrap', // wraps onto more lines at large font sizes instead of overflowing
    justifyContent: 'center',
    gap: Spacing.s,
  },
  chip: {
    minHeight: TouchTarget.min,
    paddingHorizontal: Spacing.l,
    justifyContent: 'center',
    borderRadius: Radius.l,
  },
});
