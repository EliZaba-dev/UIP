import Ionicons from '@expo/vector-icons/Ionicons';
import type { ReactNode } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { AppButton, type IconName } from '@/components/app-button';
import { AppText } from '@/components/app-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type Props = {
  kind: 'loading' | 'empty' | 'error' | 'info';
  title: string;
  message?: string;
  /** The way out (D9): every error and empty state offers one next step. */
  action?: { label: string; onPress: () => void; icon?: IconName };
  children?: ReactNode;
};

const ICONS: Record<Exclude<Props['kind'], 'loading'>, IconName> = {
  empty: 'search-outline',
  error: 'cloud-offline-outline',
  info: 'information-circle-outline',
};

/**
 * One component for the loading / empty / error states of every screen (D8):
 * the same layout each time (repetition), so the user learns it once.
 * `accessibilityLiveRegion` makes TalkBack read the new state when it appears.
 */
export function StateView({ kind, title, message, action, children }: Props) {
  const { colors } = useTheme();
  return (
    <View style={styles.container} accessibilityLiveRegion={kind === 'error' ? 'assertive' : 'polite'}>
      {kind === 'loading' ? (
        <ActivityIndicator size="large" color={colors.primary} />
      ) : (
        <Ionicons
          name={ICONS[kind]}
          size={44}
          color={kind === 'error' ? colors.danger : colors.textSecondary}
          importantForAccessibility="no"
        />
      )}
      <AppText variant="heading" tone={kind === 'error' ? 'danger' : 'default'} style={styles.center} accessibilityRole="header">
        {title}
      </AppText>
      {message && (
        <AppText variant="body" tone="secondary" style={styles.center}>
          {message}
        </AppText>
      )}
      {action && <AppButton label={action.label} icon={action.icon} variant="primary" onPress={action.onPress} style={styles.action} />}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: Spacing.m,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.xxl,
  },
  center: {
    textAlign: 'center',
  },
  action: {
    alignSelf: 'stretch',
    marginTop: Spacing.s,
  },
});
