import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ArtworkImage } from '@/components/artwork-image';
import { Radius, Spacing, TouchTarget, Type } from '@/constants/theme';
import { useArtworkDetail } from '@/hooks/use-artwork-detail';
import { creatorLine, pictureLabel } from '@/lib/artwork-text';

// The viewer is always black with white text, whatever the theme: the picture
// is the only thing that should stand out (contrast), and the colours stay
// calm for Raili in the evening. White on black is 21:1.
const INK = '#FFFFFF';
const GROUND = '#000000';
const ZOOM = 2;

/**
 * E1 Comfort view (Raili): a tap on a picture shows it full screen.
 *
 * - The picture fits the whole screen (contain: nothing is cropped).
 * - "Zoom in 2×" is a button, not a pinch: two-finger gestures are hard for
 *   many people (WCAG 2.5.1 asks for a single-pointer alternative). When zoomed,
 *   one finger drags the picture around.
 * - Close is a big worded button at the bottom, in thumb reach; the system back
 *   button / gesture closes it too.
 */
export function ComfortViewScreen() {
  const params = useLocalSearchParams<{ id: string }>();
  const { state } = useArtworkDetail(Number(params.id));
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [zoomed, setZoomed] = useState(false);
  // The real space left for the picture, measured after layout: at the largest
  // font the caption and buttons are taller, and the picture must not hide under them.
  const [area, setArea] = useState({ width, height: height * 0.7 });

  // Saved works use the file on the phone; others the search result's picture.
  const artwork = state.status === 'success' ? state.artwork : state.preview;
  const uri = state.localImageUri ?? artwork?.image?.url ?? null;
  const label = artwork ? pictureLabel(artwork) : 'Picture';

  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));

  const fitBox = { width: area.width, height: area.height };
  const zoomBox = { width: area.width * ZOOM, height: area.height * ZOOM };

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <StatusBar style="light" hidden />

      <View
        style={styles.pictureArea}
        onLayout={(e) => setArea({ width: e.nativeEvent.layout.width, height: e.nativeEvent.layout.height })}>
        {!uri ? (
          <Text style={[Type.body, styles.message]} accessibilityLiveRegion="polite">
            {state.status === 'loading' ? 'Loading the picture…' : 'There is no picture for this work.'}
          </Text>
        ) : zoomed ? (
          // Two nested scroll views: up/down outside, left/right inside.
          <ScrollView
            contentContainerStyle={{ height: zoomBox.height }}
            accessibilityLabel={`${label}. Zoomed in. Drag with one finger to move around.`}>
            <ScrollView horizontal nestedScrollEnabled contentContainerStyle={{ width: zoomBox.width }}>
              <ArtworkImage uri={uri} label={label} style={zoomBox} hideFromScreenReader onBlack />
            </ScrollView>
          </ScrollView>
        ) : (
          <ArtworkImage uri={uri} label={label} style={fitBox} onBlack />
        )}
      </View>

      <View style={[styles.controls, { paddingBottom: insets.bottom + Spacing.m }]}>
        {artwork && (
          <Text style={[Type.label, styles.caption]} numberOfLines={2}>
            {artwork.title}
            <Text style={Type.caption}>{`  ·  ${creatorLine(artwork)}`}</Text>
          </Text>
        )}
        <View style={styles.buttons}>
          {uri && (
            <ViewerButton
              label={zoomed ? 'Fit to screen' : `Zoom in ${ZOOM}×`}
              hint={zoomed ? 'Shows the whole picture again' : 'Makes the picture twice as big; drag to move around'}
              onPress={() => setZoomed((z) => !z)}
            />
          )}
          <ViewerButton label="Close" hint="Back to the artwork" onPress={close} filled />
        </View>
      </View>
    </View>
  );
}

function ViewerButton({ label, hint, onPress, filled = false }: { label: string; hint: string; onPress: () => void; filled?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={hint}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: filled ? INK : GROUND, opacity: pressed ? 0.8 : 1 },
      ]}>
      <Text style={[Type.label, { color: filled ? GROUND : INK, textAlign: 'center' }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: GROUND,
  },
  pictureArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  message: {
    color: INK,
    textAlign: 'center',
    padding: Spacing.xl,
  },
  controls: {
    paddingHorizontal: Spacing.l,
    paddingTop: Spacing.m,
    gap: Spacing.m,
  },
  caption: {
    color: INK,
    textAlign: 'center',
  },
  buttons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.m,
  },
  button: {
    flexGrow: 1,
    flexBasis: 140,
    minHeight: TouchTarget.primary,
    paddingHorizontal: Spacing.l,
    borderRadius: Radius.m,
    borderWidth: 2,
    borderColor: INK,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
