import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import type { Artwork } from '@/api/museum';
import { AppButton } from '@/components/app-button';
import { AppText } from '@/components/app-text';
import { ArtworkImage } from '@/components/artwork-image';
import { Radius, Spacing, TouchTarget } from '@/constants/theme';
import { useLargeText, useTheme } from '@/hooks/use-theme';
import { cardLabel, creatorLine, pictureLabel } from '@/lib/artwork-text';
import { formatBytes } from '@/lib/text';

type Props = {
  artwork: Artwork;
  /**
   * Opens the work. Optional while the detail screen does not exist yet:
   * without it the card is plain content, not a button that does nothing.
   */
  onOpen?: () => void;
  /** Local file for saved works (no network needed); otherwise the museum URL is used. */
  localImageUri?: string | null;
  /**
   * E2 Data saver: when false, the picture slot becomes a "Show picture" button
   * and nothing is downloaded until the user taps it.
   */
  showPicture?: boolean;
  onShowPicture?: () => void;
  /** An action under the text, e.g. Save or Remove (proximity: inside the card it acts on). */
  footer?: ReactNode;
};

const THUMB = 104;

/**
 * D3: one card per artwork, the same everywhere (repetition): picture, title,
 * artist, date. A single-column list rather than a grid, so long titles have
 * room and each card is one big tap target.
 *
 * At the largest font sizes the picture moves above the text (D10): a 104 dp
 * picture next to 2x text would leave a column only a few words wide.
 */
export function ArtworkCard({ artwork, onOpen, localImageUri, showPicture = true, onShowPicture, footer }: Props) {
  const { colors, borderWidth } = useTheme();
  const large = useLargeText();

  // A local file costs no data, and a work without a picture has nothing to download.
  const pictureVisible = showPicture || !!localImageUri || !artwork.image;
  const imageBox = large
    ? { width: '100%' as const, aspectRatio: Math.max(artwork.image?.aspectRatio ?? 1, 0.75), borderRadius: Radius.s }
    : styles.thumb;

  const picture = (
    <ArtworkImage
      uri={localImageUri ?? artwork.image?.url ?? null}
      label={pictureLabel(artwork)}
      compact
      // The card text below speaks for the picture when the card is a button.
      hideFromScreenReader={!!onOpen}
      style={imageBox}
    />
  );

  const text = (
    <>
      <AppText variant="cardTitle">{artwork.title}</AppText>
      <AppText variant="body">{creatorLine(artwork)}</AppText>
      {artwork.date && (
        <AppText variant="caption" tone="secondary">
          {artwork.date}
        </AppText>
      )}
    </>
  );
  const textStyle = [styles.text, !large && styles.textBeside];

  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border, borderWidth }]}>
      <View style={large ? styles.stacked : styles.row}>
        {!pictureVisible ? (
          <AppButton
            label={['Show picture', formatBytes(artwork.image?.bytes)].filter(Boolean).join(' · ')}
            accessibilityLabel={`Show picture of ${artwork.title}`}
            accessibilityHint={`Downloads this one picture${artwork.image?.bytes ? `, ${formatBytes(artwork.image.bytes)}` : ''}`}
            variant="quiet"
            onPress={() => onShowPicture?.()}
            style={[
              large ? styles.saverStacked : styles.thumb,
              styles.saver,
              { borderColor: colors.primary, borderWidth: borderWidth + 1 },
            ]}
          />
        ) : onOpen ? (
          // focusable={false} / aria-hidden: on the web a Pressable is a tab stop even with
          // accessible={false}, and an unnamed one would be an empty stop in the tab order.
          <Pressable
            onPress={onOpen}
            accessible={false}
            focusable={false}
            aria-hidden
            importantForAccessibility="no-hide-descendants">
            {picture}
          </Pressable>
        ) : (
          picture
        )}

        {onOpen ? (
          <Pressable
            onPress={onOpen}
            accessibilityRole="button"
            accessibilityLabel={cardLabel(artwork)}
            accessibilityHint="Opens the artwork"
            style={({ pressed }) => [...textStyle, { opacity: pressed ? 0.75 : 1 }]}>
            {text}
          </Pressable>
        ) : (
          // One stop for TalkBack: title, artist and date read together, in screen order.
          <View accessible accessibilityLabel={cardLabel(artwork)} style={textStyle}>
            {text}
          </View>
        )}
      </View>
      {footer}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.m,
    padding: Spacing.m,
    gap: Spacing.m,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.m,
  },
  stacked: {
    gap: Spacing.m,
  },
  thumb: {
    width: THUMB,
    height: THUMB,
    borderRadius: Radius.s,
  },
  saver: {
    paddingHorizontal: Spacing.xs,
    borderStyle: 'dashed',
  },
  saverStacked: {
    width: '100%',
    minHeight: TouchTarget.primary * 2,
    borderRadius: Radius.s,
  },
  text: {
    gap: Spacing.xs,
    minHeight: TouchTarget.min,
  },
  textBeside: {
    flex: 1,
    minHeight: THUMB,
  },
});
