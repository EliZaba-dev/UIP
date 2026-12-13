import { Image } from 'expo-image';
import { useState } from 'react';
import { ActivityIndicator, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { AppText } from '@/components/app-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type Props = {
  /** Remote picture URL, or a local file:// URI for a saved work (works offline). */
  uri: string | null;
  /** What TalkBack says. Required: every picture in the app has a label (C7). */
  label: string;
  style?: StyleProp<ViewStyle>;
  /** 'contain' shows the whole artwork — we never crop art to fit a box. */
  contentFit?: 'contain' | 'cover';
  /** Text size of the fallback messages; thumbnails use the smaller one. */
  compact?: boolean;
  /** Set when the picture is inside a button that already speaks for it. */
  hideFromScreenReader?: boolean;
  /** On the black comfort view: white spinner and messages instead of theme colours. */
  onBlack?: boolean;
};

/**
 * A picture with its own feedback states (D8): loading, loaded, failed, none.
 * The box always has its size before the picture arrives, so the layout does not jump.
 */
export function ArtworkImage({
  uri,
  label,
  style,
  contentFit = 'contain',
  compact = false,
  hideFromScreenReader = false,
  onBlack = false,
}: Props) {
  const { colors } = useTheme();
  const ink = onBlack ? '#FFFFFF' : colors.textSecondary;
  const ground = onBlack ? '#000000' : colors.placeholder;
  const [status, setStatus] = useState<'loading' | 'loaded' | 'error'>('loading');
  const [prevUri, setPrevUri] = useState(uri);
  if (uri !== prevUri) {
    // A recycled row got a new picture: start over (state reset during render, not in an effect).
    setPrevUri(uri);
    setStatus('loading');
  }

  const a11y = hideFromScreenReader
    ? { accessible: false, 'aria-hidden': true, importantForAccessibility: 'no-hide-descendants' as const }
    : { accessible: true, accessibilityRole: 'image' as const, accessibilityLabel: label };

  if (!uri) {
    return (
      <View style={[styles.box, { backgroundColor: ground }, style]} {...a11y}>
        <AppText variant={compact ? 'caption' : 'body'} style={[styles.message, { color: ink }]}>
          No picture available
        </AppText>
      </View>
    );
  }

  return (
    <View style={[styles.box, { backgroundColor: ground }, style]} {...a11y}>
      {status !== 'error' && (
        <Image
          source={{ uri }}
          style={StyleSheet.absoluteFill}
          contentFit={contentFit}
          // The wrapper above carries the spoken label (role "image"); an empty alt keeps
          // the <img> that expo-image draws on the web from being announced a second time.
          alt=""
          transition={150}
          // 'disk' (the default) keeps pictures between launches: scrolling back
          // or reopening a result does not download the same JPEG twice.
          cachePolicy="disk"
          recyclingKey={uri}
          onLoad={() => setStatus('loaded')}
          onError={() => setStatus('error')}
        />
      )}
      {status === 'loading' && <ActivityIndicator color={ink} />}
      {status === 'error' && (
        <AppText variant="caption" style={[styles.message, { color: ink }]}>
          {compact ? 'Picture did not load' : 'The picture could not be loaded. Check your connection.'}
        </AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  message: {
    textAlign: 'center',
    padding: Spacing.s,
  },
});
