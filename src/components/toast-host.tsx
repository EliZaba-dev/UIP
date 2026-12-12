import Ionicons from '@expo/vector-icons/Ionicons';
import { useSegments } from 'expo-router';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { MaxContentWidth, Radius, Spacing, TouchTarget } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useToast } from '@/hooks/use-toast';
import { tabBarHeight } from '@/lib/layout';

/**
 * Draws the current toast near the bottom of the screen — above the tab bar on
 * tab screens — where Mikko's thumb can reach "Undo".
 * Balance: the message on the left, the action on the right.
 */
export function ToastHost() {
  const { toast, runAction, dismiss, persistent } = useToast();
  const { colors, borderWidth } = useTheme();
  const insets = useSafeAreaInsets();
  const { fontScale } = useWindowDimensions();
  const segments = useSegments();

  if (!toast) return null;

  const onTabs = segments[0] === '(tabs)';
  const bottom = (onTabs ? tabBarHeight(fontScale, insets.bottom) : insets.bottom) + Spacing.m;

  return (
    <View
      pointerEvents="box-none"
      style={[styles.wrap, { bottom }]}
      accessibilityLiveRegion="polite">
      <View
        style={[
          styles.toast,
          { backgroundColor: colors.toastBackground, borderColor: colors.toastAction, borderWidth: toast.tone === 'error' ? borderWidth + 1 : 0 },
        ]}>
        <Ionicons
          name={toast.tone === 'error' ? 'alert-circle' : 'checkmark-circle'}
          size={24}
          color={colors.toastText}
          importantForAccessibility="no"
        />
        <AppText variant="body" style={[styles.message, { color: colors.toastText }]}>
          {toast.message}
        </AppText>
        {toast.action && (
          <ToastButton label={toast.action.label} onPress={runAction} color={colors.toastAction} borderWidth={borderWidth} />
        )}
        {(persistent || !toast.action) && (
          <ToastButton
            label={toast.action ? 'Dismiss' : 'OK'}
            onPress={dismiss}
            color={colors.toastAction}
            borderWidth={0}
          />
        )}
      </View>
    </View>
  );
}

function ToastButton({ label, onPress, color, borderWidth }: { label: string; onPress: () => void; color: string; borderWidth: number }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [styles.button, { borderColor: color, borderWidth: borderWidth ? borderWidth + 1 : 0, opacity: pressed ? 0.75 : 1 }]}>
      <AppText variant="label" style={{ color }}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: Spacing.m,
    right: Spacing.m,
  },
  toast: {
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: Spacing.s,
    paddingVertical: Spacing.s,
    paddingLeft: Spacing.m,
    paddingRight: Spacing.s,
    borderRadius: Radius.m,
    elevation: 6,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  message: {
    flex: 1,
    minWidth: 160, // at the largest font the buttons wrap below the message
  },
  button: {
    minHeight: TouchTarget.min,
    minWidth: TouchTarget.min,
    paddingHorizontal: Spacing.m,
    borderRadius: Radius.s,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
