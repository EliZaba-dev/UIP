import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';

import { AppButton } from '@/components/app-button';
import { AppText } from '@/components/app-text';
import { ArtworkCard } from '@/components/artwork-card';
import { OfflineBanner } from '@/components/offline-banner';
import { Screen } from '@/components/screen';
import { StateView } from '@/components/state-view';
import { Spacing } from '@/constants/theme';
import { completeSavedCopies, useSaveActions, useSavedList } from '@/hooks/use-saved-artworks';
import { useSettings } from '@/hooks/use-settings';
import { openArtwork } from '@/lib/navigation';

/**
 * Saved tab (C3). Everything here comes from SQLite and files on the phone,
 * so it works in airplane mode. The VIEW in MVVM: no SQL here (C6).
 */
export function SavedScreen() {
  const { items, loading, failed } = useSavedList();
  const { remove } = useSaveActions();
  const { settings } = useSettings();
  const [revealed, setRevealed] = useState<ReadonlySet<number>>(new Set());

  // Each time the tab is opened, try to complete works that were saved offline
  // (their picture and their facts). Does nothing when offline.
  useFocusEffect(
    useCallback(() => {
      void completeSavedCopies();
    }, []),
  );

  if (loading) {
    return (
      <Screen>
        <StateView kind="loading" title="Opening your saved works…" />
      </Screen>
    );
  }

  if (failed) {
    return (
      <Screen>
        <StateView
          kind="error"
          title="Your saved works could not be opened"
          message="Something went wrong with the storage on this phone. Close the app and open it again. Nothing has been deleted."
        />
      </Screen>
    );
  }

  return (
    <Screen>
      <OfflineBanner message="Your saved works below still open." />
      <FlatList
        data={items}
        keyExtractor={(item) => String(item.artwork.id)}
        contentContainerStyle={styles.content}
        ListHeaderComponent={
          items.length > 0 ? (
            <AppText variant="caption" tone="secondary" style={styles.count} accessibilityRole="header">
              {items.length === 1 ? '1 work' : `${items.length} works`} · stored on this phone, open without a network
            </AppText>
          ) : undefined
        }
        ListEmptyComponent={
          <StateView
            kind="info"
            title="No saved works yet"
            message="Search for an artwork and press Save on its card. Saved works stay on this phone and open even without a network."
            action={{ label: 'Go to Search', icon: 'search', onPress: () => router.navigate('/') }}
          />
        }
        ItemSeparatorComponent={Separator}
        renderItem={({ item: { artwork, localImageUri } }) => (
          <ArtworkCard
            artwork={artwork}
            localImageUri={localImageUri}
            onOpen={() => openArtwork(artwork.id)}
            showPicture={!settings.dataSaver || revealed.has(artwork.id)}
            onShowPicture={() => setRevealed((current) => new Set(current).add(artwork.id))}
            footer={
              // Proximity: Remove lives inside the card of the work it removes.
              <AppButton
                label="Remove"
                icon="trash-outline"
                accessibilityLabel={`Remove ${artwork.title} from saved`}
                onPress={() => remove(artwork.id)}
              />
            }
          />
        )}
        // Room for the Undo bar so it never covers the last card's button.
        ListFooterComponent={<View style={styles.footerSpace} />}
      />
    </Screen>
  );
}

function Separator() {
  return <View style={styles.separator} />;
}

const styles = StyleSheet.create({
  content: {
    padding: Spacing.l,
    flexGrow: 1,
  },
  count: {
    marginBottom: Spacing.l,
  },
  separator: {
    height: Spacing.m,
  },
  footerSpace: {
    height: 96,
  },
});
