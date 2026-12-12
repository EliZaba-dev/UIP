import type { ErrorBoundaryProps } from 'expo-router';
import { Pressable, StyleSheet, Text, useColorScheme, View } from 'react-native';

import { getTheme, Radius, Spacing, TouchTarget, Type } from '@/constants/theme';

/**
 * Last line of defence (C4: no crashes, no raw error text). If a screen throws
 * while rendering, Expo Router shows this instead of a red box or a closed app.
 * It uses the default palette directly: the providers may be what broke.
 * The technical error is logged for the developer, never shown to the user.
 */
export function AppErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  const { colors } = getTheme(useColorScheme() === 'dark', false);
  if (__DEV__) console.error(error);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]} accessibilityLiveRegion="assertive">
      <Text style={[Type.heading, styles.center, { color: colors.text }]} accessibilityRole="header">
        Something went wrong on this screen
      </Text>
      <Text style={[Type.body, styles.center, { color: colors.text }]}>
        This is a fault in the app, not something you did.
      </Text>
      <Pressable
        onPress={() => void retry()}
        accessibilityRole="button"
        style={({ pressed }) => [styles.button, { backgroundColor: colors.primary, opacity: pressed ? 0.8 : 1 }]}>
        <Text style={[Type.label, { color: colors.onPrimary }]}>Try again</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    gap: Spacing.l,
    padding: Spacing.xl,
  },
  center: {
    textAlign: 'center',
  },
  button: {
    minHeight: TouchTarget.primary,
    borderRadius: Radius.m,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
