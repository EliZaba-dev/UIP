import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useLocalSearchParams } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';

import type { Artwork, ArtworkDetail } from '@/api/museum';
import { DATA_SOURCE } from '@/api/museum';
import { AppButton } from '@/components/app-button';
import { AppText } from '@/components/app-text';
import { ArtworkImage } from '@/components/artwork-image';
import { FactRow, hasAnyFact } from '@/components/fact-row';
import { OfflineBanner } from '@/components/offline-banner';
import { Screen } from '@/components/screen';
import { StateView } from '@/components/state-view';
import { Radius, Spacing, TouchTarget } from '@/constants/theme';
import { useAnnounce } from '@/hooks/use-announce';
import { useArtworkDetail } from '@/hooks/use-artwork-detail';
import { useSaveActions, useSavedIds } from '@/hooks/use-saved-artworks';
import { useTheme } from '@/hooks/use-theme';
import { pictureLabel } from '@/lib/artwork-text';
import { friendlyError } from '@/lib/error-messages';
import { openViewer } from '@/lib/navigation';

/**
 * Detail screen (C2). D5 order of information = order of importance:
 *   picture → title → artist and date → facts → description → source.
 */
export function ArtworkDetailScreen() {
  const params = useLocalSearchParams<{ id: string }>();
  const id = Number(params.id);
  const { state, retry } = useArtworkDetail(id);

  const saved = useSavedIds().has(id);
  const { save, remove } = useSaveActions();

  const shown: Artwork | null = state.status === 'success' ? state.artwork : state.preview;
  const detail: ArtworkDetail | null = state.status === 'success' ? state.artwork : null;
  // A saved work shows the picture file on the phone, also while its facts are loading.
  const localImageUri = state.localImageUri;
  const error = state.status === 'error' ? friendlyError(state.error) : null;
  useAnnounce(error?.title);

  return (
    <Screen>
      {/* A complete saved work opens fine offline, so only warn when this one needs the network. */}
      {state.status !== 'success' && <OfflineBanner message="The details of this work need a connection." />}
      <ScrollView contentContainerStyle={styles.content}>
        {shown && (
          <Header
            artwork={shown}
            localImageUri={localImageUri}
            onOpenViewer={() => openViewer(id)}
          />
        )}

        {/* Save only once the facts are loaded, so a saved copy is always complete. */}
        {detail && <SaveControl saved={saved} title={detail.title} onSave={() => save(detail)} onRemove={() => remove(id)} />}

        {state.status === 'loading' && (
          <StateView kind="loading" title={shown ? 'Loading the details…' : 'Loading the artwork…'} />
        )}

        {state.status === 'error' && error && (
          <StateView
            kind="error"
            title={error.title}
            message={error.message}
            action={
              state.error === 'not-found'
                ? { label: 'Back to search', onPress: () => router.back(), icon: 'arrow-back' }
                : { label: 'Try again', onPress: retry, icon: 'refresh' }
            }
          />
        )}

        {detail && <Facts artwork={detail} />}
      </ScrollView>
    </Screen>
  );
}

function Header({
  artwork,
  localImageUri,
  onOpenViewer,
}: {
  artwork: Artwork;
  localImageUri: string | null;
  onOpenViewer: () => void;
}) {
  const { colors, borderWidth } = useTheme();
  const { height } = useWindowDimensions();
  const image = artwork.image;

  return (
    <View style={styles.header}>
      {image ? (
        // E1 Comfort view: a tap on the picture opens it full screen. The chip
        // with a word tells sighted users; the hint tells TalkBack users.
        <Pressable
          onPress={onOpenViewer}
          accessibilityRole="imagebutton"
          accessibilityLabel={pictureLabel(artwork)}
          accessibilityHint="Opens the picture full screen"
          style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}>
          <ArtworkImage
            uri={localImageUri ?? image.url}
            label={pictureLabel(artwork)}
            hideFromScreenReader
            // Balance: capped at half the screen so the title stays visible
            // without scrolling; the full size is one tap away.
            style={[styles.picture, { aspectRatio: image.aspectRatio, maxHeight: height * 0.5 }]}
          />
          <View style={[styles.chip, { backgroundColor: colors.surface, borderColor: colors.text, borderWidth }]}>
            <Ionicons name="expand" size={18} color={colors.text} importantForAccessibility="no" />
            <AppText variant="caption" style={styles.chipText}>
              Full screen
            </AppText>
          </View>
        </Pressable>
      ) : (
        <ArtworkImage uri={null} label={`No picture available for ${artwork.title}`} style={styles.noPicture} />
      )}

      <View style={styles.titleBlock}>
        <AppText variant="title" accessibilityRole="header">
          {artwork.title}
        </AppText>
        {artwork.creator && <AppText variant="body">{artwork.creator}</AppText>}
        {artwork.date && (
          <AppText variant="body" tone="secondary">
            {artwork.date}
          </AppText>
        )}
      </View>
    </View>
  );
}

/**
 * D6: a big button with a word ("Save"), not a small heart icon. Saved state is
 * shown in words too, and the button turns into an outlined "Remove from saved"
 * (contrast: the filled button is the one action we suggest).
 */
function SaveControl({
  saved,
  title,
  onSave,
  onRemove,
}: {
  saved: boolean;
  title: string;
  onSave: () => void;
  onRemove: () => void;
}) {
  const { colors } = useTheme();
  if (!saved) {
    return (
      <AppButton
        label="Save"
        icon="bookmark-outline"
        variant="primary"
        accessibilityLabel={`Save ${title}`}
        accessibilityHint="Keeps this work on your phone, so it opens without a network"
        onPress={onSave}
      />
    );
  }
  return (
    <View style={styles.savedBlock}>
      <View style={styles.savedStatus}>
        <Ionicons name="bookmark" size={22} color={colors.primary} importantForAccessibility="no" />
        <AppText variant="label">Saved on this phone</AppText>
      </View>
      <AppButton
        label="Remove from saved"
        icon="trash-outline"
        accessibilityLabel={`Remove ${title} from saved`}
        onPress={onRemove}
      />
    </View>
  );
}

function Facts({ artwork }: { artwork: ArtworkDetail }) {
  const facts: [string, string | null][] = [
    ['Type', artwork.type],
    ['Technique', artwork.technique],
    ['Culture', artwork.culture],
    ['Size', artwork.measurements],
    ['On view', artwork.location ? `Gallery ${artwork.location}` : null],
    ['Department', artwork.department],
    ['Credit', artwork.creditLine],
    ['Museum no.', artwork.accessionNumber],
  ];
  const webUrl = artwork.webUrl;

  return (
    <View style={styles.sections}>
      {hasAnyFact(facts.map(([, v]) => v)) && (
        <View style={styles.section}>
          <AppText variant="heading" accessibilityRole="header">
            About this work
          </AppText>
          {facts.map(([label, value]) => (
            <FactRow key={label} label={label} value={value} />
          ))}
        </View>
      )}

      {artwork.description && (
        <View style={styles.section}>
          <AppText variant="heading" accessibilityRole="header">
            Description
          </AppText>
          <AppText variant="body">{artwork.description}</AppText>
        </View>
      )}

      <View style={styles.section}>
        <AppText variant="heading" accessibilityRole="header">
          Source
        </AppText>
        <AppText variant="body">
          {DATA_SOURCE.name}. The data and picture are {DATA_SOURCE.licence}: free for anyone to use.
        </AppText>
        {webUrl && (
          <AppButton
            label="Open on clevelandart.org"
            icon="open-outline"
            accessibilityHint="Opens the museum's web page in a browser"
            onPress={() => void WebBrowser.openBrowserAsync(webUrl).catch(() => undefined)}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: Spacing.l,
    paddingBottom: Spacing.xxl,
    gap: Spacing.xl,
  },
  header: {
    gap: Spacing.l,
  },
  picture: {
    width: '100%',
    borderRadius: Radius.s,
  },
  noPicture: {
    width: '100%',
    height: 160,
    borderRadius: Radius.s,
  },
  chip: {
    position: 'absolute',
    right: Spacing.s,
    bottom: Spacing.s,
    minHeight: TouchTarget.min - 12,
    paddingHorizontal: Spacing.m,
    borderRadius: Radius.l,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  chipText: {
    fontWeight: '700',
  },
  titleBlock: {
    gap: Spacing.xs,
  },
  savedBlock: {
    gap: Spacing.s,
  },
  savedStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
  },
  sections: {
    gap: Spacing.xl, // big gaps between sections, small gaps inside them (proximity)
  },
  section: {
    gap: Spacing.s,
  },
});
