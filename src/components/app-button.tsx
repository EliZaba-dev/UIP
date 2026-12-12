import Ionicons from "@expo/vector-icons/Ionicons";
import type { ComponentProps } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  type StyleProp,
  type ViewStyle,
} from "react-native";

import { AppText } from "@/components/app-text";
import { Radius, Spacing, TouchTarget } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";

export type IconName = ComponentProps<typeof Ionicons>["name"];

type Props = {
  /** Always required: the app has no icon-only buttons ("no mystery-meat navigation"). */
  label: string;
  onPress: () => void;
  /** primary = filled (one per screen), secondary = outlined, quiet = text only. */
  variant?: "primary" | "secondary" | "quiet";
  icon?: IconName;
  /** Shows a spinner AND ignores further presses (break-it test: many fast taps). */
  loading?: boolean;
  disabled?: boolean;
  /** Use when the visible word needs context for TalkBack, e.g. "Remove Cat Coffin from saved". */
  accessibilityLabel?: string;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
};

export function AppButton({
  label,
  onPress,
  variant = "secondary",
  icon,
  loading = false,
  disabled = false,
  accessibilityLabel,
  accessibilityHint,
  style,
}: Props) {
  const { colors, borderWidth } = useTheme();
  const inactive = disabled || loading;

  const background =
    variant === "primary"
      ? colors.primary
      : variant === "secondary"
        ? colors.surface
        : "transparent";
  const foreground = variant === "primary" ? colors.onPrimary : colors.primary;

  return (
    <Pressable
      onPress={inactive ? undefined : onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: inactive, busy: loading }}
      aria-disabled={inactive} // web screen readers read aria-*, not accessibilityState
      aria-busy={loading}
      style={({ pressed }) => [
        styles.base,
        {
          minHeight:
            variant === "primary" ? TouchTarget.primary : TouchTarget.min,
          backgroundColor: background,
          borderColor: variant === "quiet" ? "transparent" : colors.primary,
          borderWidth: variant === "quiet" ? 0 : borderWidth + 1,
          opacity: disabled ? 0.55 : pressed ? 0.8 : 1,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={foreground} />
      ) : icon ? (
        <Ionicons
          name={icon}
          size={22}
          color={foreground}
          importantForAccessibility="no"
        />
      ) : null}
      <AppText variant="label" style={[styles.label, { color: foreground }]}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.s,
    paddingHorizontal: Spacing.l,
    paddingVertical: Spacing.s,
    borderRadius: Radius.m,
  },
  label: {
    textAlign: "center",
    flexShrink: 1, // wrap instead of overflowing at the largest font size
  },
});
