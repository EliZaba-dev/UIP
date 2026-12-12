import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, View } from 'react-native';

import { AppButton, type IconName } from '@/components/app-button';
import { AppText } from '@/components/app-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type Props = {
  tone: 'info' | 'error';
  title: string;
  message?: string;
  action?: { label: string; onPress: () => void; loading?: boolean };
};

/**
 * A small message inside a screen that is otherwise working: "Could not load
 * more", "These are results from your last visit". Unlike StateView it does
 * not replace the content — the results the user already has stay visible.
 */
export function InlineNotice({ tone, title, message, action }: Props) {
  const { colors, borderWidth } = useTheme();
  const icon: IconName = tone === 'error' ? 'alert-circle-outline' : 'time-outline';
  return (
    <View
      accessibilityLiveRegion="polite"
      style={[
        styles.box,
        { borderColor: tone === 'error' ? colors.danger : colors.border, borderWidth: borderWidth + (tone === 'error' ? 1 : 0), backgroundColor: colors.surface },
      ]}>
      <View style={styles.row}>
        <Ionicons
          name={icon}
          size={22}
          color={tone === 'error' ? colors.danger : colors.textSecondary}
          importantForAccessibility="no"
        />
        <View style={styles.text}>
          <AppText variant="label" tone={tone === 'error' ? 'danger' : 'default'}>
            {title}
          </AppText>
          {message && <AppText variant="caption">{message}</AppText>}
        </View>
      </View>
      {action && <AppButton label={action.label} onPress={action.onPress} loading={action.loading} />}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    borderRadius: Radius.m,
    padding: Spacing.m,
    gap: Spacing.m,
  },
  row: {
    flexDirection: 'row',
    gap: Spacing.s,
    alignItems: 'flex-start',
  },
  text: {
    flex: 1,
    gap: Spacing.xs,
  },
});
