import type { ReactNode } from 'react';
import { ActivityIndicator, StyleSheet, Text, useColorScheme, View } from 'react-native';

import { getTheme, Spacing, Type } from '@/constants/theme';
import { useDatabaseOpened, useDatabaseReady } from '@/hooks/use-database';

/**
 * Renders the app only when the database is ready: first open (in a browser the
 * SQLite worker must load), then migrations. It sits above the settings
 * provider (settings live in the database), so it uses the default theme directly.
 */
export function DatabaseGate({ children }: { children: ReactNode }) {
  const { opened, failed } = useDatabaseOpened();

  if (failed) return <GateMessage failed />;
  if (!opened) return <GateMessage />;
  return <MigrationGate>{children}</MigrationGate>;
}

// A separate component, because useDatabaseReady must not run before the database is open.
function MigrationGate({ children }: { children: ReactNode }) {
  const { ready, failed } = useDatabaseReady();
  if (ready) return children;
  return <GateMessage failed={failed} />;
}

function GateMessage({ failed = false }: { failed?: boolean }) {
  const { colors } = getTheme(useColorScheme() === 'dark', false);
  return (
    <View style={[styles.container, { backgroundColor: colors.background }]} accessibilityLiveRegion="polite">
      {failed ? (
        <>
          <Text style={[Type.heading, styles.center, { color: colors.danger }]} accessibilityRole="header">
            Pocket Gallery could not start
          </Text>
          <Text style={[Type.body, styles.center, { color: colors.text }]}>
            The app could not prepare its storage on this device. Close the app completely and open it again.
          </Text>
        </>
      ) : (
        <>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[Type.body, styles.center, { color: colors.text }]}>Opening Pocket Gallery…</Text>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.l,
    padding: Spacing.xl,
  },
  center: {
    textAlign: 'center',
  },
});
