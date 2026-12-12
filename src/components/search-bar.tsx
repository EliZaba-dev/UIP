import { StyleSheet, TextInput, View } from 'react-native';

import { AppButton } from '@/components/app-button';
import { AppText } from '@/components/app-text';
import { Radius, Spacing, TouchTarget, Type } from '@/constants/theme';
import { useLargeText, useTheme } from '@/hooks/use-theme';

type Props = {
  value: string;
  onChangeText: (text: string) => void;
  onSubmit: () => void;
  /** Shown under the field, e.g. "Type at least 2 letters". */
  hint?: string | null;
};

/**
 * D2: a field plus a visible Search button. The search also runs by itself
 * after a short pause, but the button is always there: it is the conventional
 * control, gives a clear moment of "now", and works for screen-reader users who
 * type slowly letter by letter.
 */
export function SearchBar({ value, onChangeText, onSubmit, hint }: Props) {
  const { colors, borderWidth } = useTheme();
  const large = useLargeText();

  return (
    <View style={styles.container}>
      <View style={[styles.row, large && styles.stacked]}>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          onSubmitEditing={onSubmit}
          placeholder="Type a word, e.g. cat"
          placeholderTextColor={colors.textSecondary}
          returnKeyType="search"
          autoCorrect={false}
          autoCapitalize="none"
          inputMode="search"
          accessibilityLabel="Search artworks"
          accessibilityHint="Results appear when you stop typing, or press Search"
          style={[
            styles.input,
            Type.body,
            {
              color: colors.text,
              backgroundColor: colors.surface,
              borderColor: colors.text,
              borderWidth: borderWidth + 1,
            },
          ]}
        />
        {/* Never blocked while a search runs: pressing again with new words must
            work at once — the old request is simply cancelled (C8). */}
        <AppButton label="Search" icon="search" variant="primary" onPress={onSubmit} />
      </View>
      {hint && (
        <AppText variant="caption" tone="danger" accessibilityLiveRegion="polite">
          {hint}
        </AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.s,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: Spacing.s,
  },
  stacked: {
    flexDirection: 'column',
  },
  input: {
    flex: 1,
    minHeight: TouchTarget.primary,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.s,
    borderRadius: Radius.m,
  },
});
