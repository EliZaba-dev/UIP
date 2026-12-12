import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useMemo } from "react";

import { AppErrorBoundary } from "@/components/app-error-boundary";
import { DatabaseGate } from "@/components/database-gate";
import { SettingsProvider } from "@/hooks/use-settings";
import { useTheme } from "@/hooks/use-theme";

// Expo Router shows this instead of crashing when a screen throws (C4).
export const ErrorBoundary = AppErrorBoundary;

/**
 * Order matters: the database must be ready before settings are read from it.
 */
export default function RootLayout() {
  return (
    <DatabaseGate>
      <SettingsProvider>
        <ThemedNavigation />
      </SettingsProvider>
    </DatabaseGate>
  );
}

/**
 * D1 Navigation: a Stack on top of bottom Tabs.
 *   (tabs)  Search for now; Saved and Settings come later.
 * The detail screen (artwork/[id]) and the comfort view (viewer/[id]) will be
 * pushed on this Stack when they are built.
 */
function ThemedNavigation() {
  const theme = useTheme();
  const { colors } = theme;

  // React Navigation draws headers and the tab bar with its own theme object,
  // so we feed it our palette: high contrast reaches the system chrome too.
  const navigationTheme = useMemo(() => {
    const base = theme.dark ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        primary: colors.primary,
        background: colors.background,
        card: colors.surface,
        text: colors.text,
        border: colors.border,
        notification: colors.danger,
      },
    };
  }, [theme.dark, colors]);

  return (
    <ThemeProvider value={navigationTheme}>
      <StatusBar style={theme.dark ? "light" : "dark"} />
      <Stack screenOptions={{ contentStyle: { backgroundColor: colors.background } }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      </Stack>
    </ThemeProvider>
  );
}
