import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Radius, Spacing, TouchTarget } from '@/constants/theme';
import { useLargeText, useTheme } from '@/hooks/use-theme';

type Props = {
  title: string;
  description: string;
  value: boolean;
  onChange: (value: boolean) => void;
};

/**
 * The CONTROL of control → state → style.
 * - The whole row is the tap target, not only the small switch (Mikko's thumb).
 * - The state is also written as a word, "On" / "Off": a switch's position
 *   alone is hard to read for Raili, and it is not colour-only.
 * - TalkBack hears: "High contrast, switch, on. Black text on white…".
 */
export function SettingRow({ title, description, value, onChange }: Props) {
  const { colors, borderWidth } = useTheme();
  const large = useLargeText();

  return (
    <Pressable
      onPress={() => onChange(!value)}
      accessibilityRole="switch"
      accessibilityLabel={title}
      accessibilityHint={description}
      accessibilityState={{ checked: value }}
      style={({ pressed }) => [
        styles.row,
        large && styles.stacked,
        { backgroundColor: colors.surface, borderColor: colors.border, borderWidth, opacity: pressed ? 0.85 : 1 },
      ]}>
      <View style={styles.text}>
        <AppText variant="cardTitle">{title}</AppText>
        <AppText variant="body" tone="secondary">
          {description}
        </AppText>
      </View>
      {/* Only the picture of the switch: the row above is the one control TalkBack announces. */}
      <View style={styles.control} importantForAccessibility="no-hide-descendants" accessible={false}>
        <AppText variant="label" tone={value ? 'primary' : 'secondary'}>
          {value ? 'On' : 'Off'}
        </AppText>
        <View
          style={[
            styles.track,
            {
              backgroundColor: value ? colors.primary : colors.surface,
              borderColor: value ? colors.primary : colors.border,
              borderWidth: borderWidth + 1,
            },
          ]}>
          <View
            style={[
              styles.thumb,
              value ? styles.thumbOn : styles.thumbOff,
              { backgroundColor: value ? colors.onPrimary : colors.border },
            ]}
          />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.m,
    padding: Spacing.l,
    minHeight: TouchTarget.primary,
    borderRadius: Radius.m,
  },
  stacked: {
    flexDirection: 'column',
    alignItems: 'flex-start',
  },
  text: {
    flex: 1,
    gap: Spacing.xs,
  },
  control: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
  },
  track: {
    width: 56,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
  },
  thumb: {
    width: 20,
    height: 20,
    borderRadius: 10,
  },
  thumbOn: { alignSelf: 'flex-end', marginRight: 4 },
  thumbOff: { alignSelf: 'flex-start', marginLeft: 4 },
});
