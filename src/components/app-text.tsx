import { Text, type TextProps } from 'react-native';

import { Type, type TypeVariant } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type TextTone = 'default' | 'secondary' | 'primary' | 'danger' | 'onPrimary';

type Props = TextProps & {
  variant?: TypeVariant;
  tone?: TextTone;
};

/** All text in the app goes through this, so sizes and colours always come from the theme (D7). */
export function AppText({ variant = 'body', tone = 'default', style, ...rest }: Props) {
  const { colors } = useTheme();
  const color = {
    default: colors.text,
    secondary: colors.textSecondary,
    primary: colors.primary,
    danger: colors.danger,
    onPrimary: colors.onPrimary,
  }[tone];
  return <Text style={[Type[variant], { color }, style]} {...rest} />;
}
