import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Spacing } from '@/constants/theme';
import { useIsOffline } from '@/hooks/use-network';
import { useTheme } from '@/hooks/use-theme';

/**
 * D8/D9 for Mikko on the bus: before he taps anything, the app says that the
 * network is gone AND what still works. Strong colour plus an icon plus words —
 * never colour alone. Announced by TalkBack when it appears.
 */
export function OfflineBanner({ message = 'Saved works still open.' }: { message?: string }) {
  const offline = useIsOffline();
  const { colors, borderWidth } = useTheme();
  if (!offline) return null;
  return (
    <View
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={[styles.banner, { backgroundColor: colors.bannerBackground, borderBottomColor: colors.bannerText, borderBottomWidth: borderWidth }]}>
      <Ionicons name="cloud-offline" size={22} color={colors.bannerText} importantForAccessibility="no" />
      <AppText variant="label" style={[styles.text, { color: colors.bannerText }]}>
        You are offline. {message}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    paddingHorizontal: Spacing.l,
    paddingVertical: Spacing.m,
  },
  text: {
    flex: 1,
  },
});
