import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useMemo } from "react";

import { AppErrorBoundary } from "@/components/app-error-boundary";
import { DatabaseGate } from "@/components/database-gate";
import { HeaderBackButton } from "@/components/header-back-button";
import { ToastHost } from "@/components/toast-host";
import { Type } from "@/constants/theme";
import { SettingsProvider } from "@/hooks/use-settings";
import { useTheme } from "@/hooks/use-theme";
import { ToastProvider } from "@/hooks/use-toast";

// Expo Router shows this instead of crashing when a screen throws (C4).
export const ErrorBoundary = AppErrorBoundary;

/**
 * Order matters: the database must be ready before settings are read from it,
 * and the toast system sits inside the theme so it can use its colours.
 */
export default function RootLayout() {
  return (
    <DatabaseGate>
      <SettingsProvider>
        <ToastProvider>
          <ThemedNavigation />
        </ToastProvider>
      </SettingsProvider>
    </DatabaseGate>
  );
}

/**
 * D1 Navigation: a Stack on top of bottom Tabs.
 *   (tabs)        Search · Saved · Settings, always one tap away, in thumb reach
 *   artwork/[id]  pushed on top: the familiar "list → detail → back" pattern
 *   viewer/[id]   comfort view, a full-screen modal over everything (E1)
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
      <Stack
        screenOptions={{
          headerTitleStyle: {
            fontSize: Type.heading.fontSize,
            fontWeight: Type.heading.fontWeight,
          },
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="artwork/[id]"
          options={{
            title: "Artwork",
            headerLeft: () => <HeaderBackButton />,
            headerBackVisible: false,
          }}
        />
        <Stack.Screen
          name="viewer/[id]"
          options={{
            headerShown: false,
            presentation: "fullScreenModal",
            animation: "fade",
          }}
        />
      </Stack>
      <ToastHost />
    </ThemeProvider>
  );
}
