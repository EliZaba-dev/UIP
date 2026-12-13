import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';

import { AppText } from '@/components/app-text';
import { Spacing, TouchTarget } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

/**
 * Android's default back button is an arrow with no word. Raili dislikes icons
 * without words, so the header shows "‹ Back" on both platforms (D1).
 * The system back gesture / hardware button still work as usual.
 */
export function HeaderBackButton() {
  const { colors } = useTheme();

  const goBack = () => {
    // Opened from a deep link there is nothing to go back to: go to Search instead.
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };

  return (
    <Pressable
      onPress={goBack}
      accessibilityRole="button"
      accessibilityLabel="Back"
      hitSlop={8}
      style={({ pressed }) => [styles.button, { opacity: pressed ? 0.7 : 1 }]}>
      <Ionicons name="chevron-back" size={24} color={colors.primary} importantForAccessibility="no" />
      <AppText variant="label" tone="primary">
        Back
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: TouchTarget.min,
    minWidth: TouchTarget.min,
    paddingRight: Spacing.s,
    flexDirection: 'row',
    alignItems: 'center',
  },
});
