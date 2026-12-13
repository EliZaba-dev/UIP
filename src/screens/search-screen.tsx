import { useMemo, useState } from "react";
import { FlatList, RefreshControl, StyleSheet, View } from "react-native";

import { SEARCH_PAGE_SIZE } from "@/api/museum";
import { AppButton } from "@/components/app-button";
import { AppText } from "@/components/app-text";
import { ArtworkCard } from "@/components/artwork-card";
import { InlineNotice } from "@/components/inline-notice";
import { OfflineBanner } from "@/components/offline-banner";
import { Screen } from "@/components/screen";
import { SearchBar } from "@/components/search-bar";
import { SourceNote } from "@/components/source-note";
import { StateView } from "@/components/state-view";
import { SuggestionChips } from "@/components/suggestion-chips";
import { Spacing } from "@/constants/theme";
import { useAnnounce } from "@/hooks/use-announce";
import { MIN_QUERY_LENGTH, useArtworkSearch } from "@/hooks/use-artwork-search";
import { useSaveActions, useSavedIds } from "@/hooks/use-saved-artworks";
import { useSettings } from "@/hooks/use-settings";
import { useTheme } from "@/hooks/use-theme";
import { friendlyError } from "@/lib/error-messages";
import { formatSavedAt } from "@/lib/format-time";

/**
 * Search tab (C1). The VIEW in MVVM: it renders what useArtworkSearch() says
 * and forwards taps to it. No fetch here (C6).
 */
export function SearchScreen() {
  const { colors } = useTheme();
  const { settings } = useSettings();
  const search = useArtworkSearch();
  // D6: each card can be saved from the list (there is no detail screen yet).
  const savedIds = useSavedIds();
  const { save, remove } = useSaveActions();
  const { state } = search;

  // E2 Data saver: the ids of pictures the user chose to load with a tap.
  // Kept here (not in the card) so they stay loaded when a row scrolls out and back.
  const [revealed, setRevealed] = useState<ReadonlySet<number>>(new Set());
  const listExtra = useMemo(() => ({ savedIds, revealed }), [savedIds, revealed]);
  const reveal = (id: number) =>
    setRevealed((current) => new Set(current).add(id));

  const countText =
    state.status === "success"
      ? `Showing ${state.items.length} of ${state.total} results for “${state.query}”`
      : null;
  const error = state.error ? friendlyError(state.error) : null;
  useAnnounce(
    state.status === "success"
      ? countText
      : state.status === "empty"
        ? `No results for ${state.query}`
        : state.status === "error"
          ? error?.title
          : null,
  );

  const header = (
    <View style={styles.header}>
      <SearchBar
        value={state.text}
        onChangeText={search.setText}
        onSubmit={search.submit}
        hint={
          state.tooShort
            ? `Type at least ${MIN_QUERY_LENGTH} letters, then press Search.`
            : null
        }
      />
      {state.refreshError && (
        <InlineNotice
          tone="error"
          title={friendlyError(state.refreshError).title}
          message="The results below are the ones you already had."
          action={{ label: "Try again", onPress: search.retry }}
        />
      )}
      {state.status === "success" &&
        state.restoredAt &&
        !state.refreshError && (
          // E3 Continue: the results are from the last visit — say so, and how old they are.
          <InlineNotice
            tone="info"
            title={`Your last search, from ${formatSavedAt(state.restoredAt)}`}
            message="Kept on your phone, so they show even without a network."
            action={{
              label: "Update results",
              onPress: search.retry,
              loading: state.refreshing,
            }}
          />
        )}
      {countText && (
        <AppText variant="caption" tone="secondary" accessibilityRole="header">
          {countText}
        </AppText>
      )}
      {state.status === "success" && settings.dataSaver && (
        // E2: say why the pictures are missing, and what to do (learnability).
        <AppText variant="caption" tone="secondary">
          Data saver is on: tap “Show picture” to load one picture.
        </AppText>
      )}
    </View>
  );

  // Loading, empty, error and the first-visit hint replace the list (D8).
  const emptyState =
    state.status === "loading" ? (
      <StateView
        kind="loading"
        title={`Searching for “${state.query}”…`}
        message="Asking the museum. This can take a moment on a slow connection."
      />
    ) : state.status === "error" && error ? (
      <StateView
        kind="error"
        title={error.title}
        message={error.message}
        action={{ label: "Try again", onPress: search.retry, icon: "refresh" }}
      />
    ) : state.status === "empty" ? (
      <StateView
        kind="empty"
        title={`No artworks found for “${state.query}”`}
        message="Try a different or simpler word, or one of these:"
      >
        <SuggestionChips onPick={search.searchFor} />
      </StateView>
    ) : (
      <StateView
        kind="info"
        title="Find art from the museum"
        message="Type a word above, or try one of these:"
      >
        <SuggestionChips onPick={search.searchFor} />
      </StateView>
    );

  const footer = (
    <View style={styles.footer}>
      {search.hasMore && state.moreStatus === "error" && state.moreError && (
        <InlineNotice
          tone="error"
          title={friendlyError(state.moreError).title}
          message="The results above are still here."
          action={{ label: "Try again", onPress: search.loadMore }}
        />
      )}
      {search.hasMore && state.moreStatus !== "error" && (
        // D4: an explicit button instead of infinite scroll — Mikko decides when
        // the next page (and its pictures) is downloaded.
        <AppButton
          label={
            state.moreStatus === "loading"
              ? "Loading more…"
              : `Load ${Math.min(SEARCH_PAGE_SIZE, state.total - state.items.length)} more`
          }
          icon="chevron-down"
          loading={state.moreStatus === "loading"}
          onPress={search.loadMore}
        />
      )}
      {state.status === "success" && !search.hasMore && (
        <AppText variant="caption" tone="secondary" style={styles.center}>
          That is all {state.items.length} results.
        </AppText>
      )}
      <SourceNote />
    </View>
  );

  return (
    <Screen>
      <OfflineBanner message="Searching needs a connection. Saved works still open." />
      <FlatList
        data={state.status === "success" ? state.items : []}
        keyExtractor={(item) => String(item.id)}
        // The rows change when a work is saved or a picture is revealed, not only when the data does.
        extraData={listExtra}
        renderItem={({ item }) => (
          <ArtworkCard
            artwork={item}
            showPicture={!settings.dataSaver || revealed.has(item.id)}
            onShowPicture={() => reveal(item.id)}
            footer={
              savedIds.has(item.id) ? (
                // Saved: the state in words, and an outlined way back (contrast: not the main action).
                <AppButton
                  label="Saved · Remove"
                  icon="bookmark"
                  accessibilityLabel={`${item.title} is saved. Remove it from saved`}
                  onPress={() => remove(item.id)}
                />
              ) : (
                // Not saved: the one filled button on the card, a word and not only a heart (D6).
                <AppButton
                  label="Save"
                  icon="bookmark-outline"
                  variant="primary"
                  accessibilityLabel={`Save ${item.title}`}
                  onPress={() => save(item)}
                />
              )
            }
          />
        )}
        ListHeaderComponent={header}
        ListEmptyComponent={emptyState}
        ListFooterComponent={footer}
        ItemSeparatorComponent={Separator}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        // Render few rows ahead (default is ~10 screens): pictures of rows far
        // below are not downloaded until the user actually scrolls near them.
        initialNumToRender={6}
        maxToRenderPerBatch={6}
        windowSize={5}
        refreshControl={
          state.status === "success" ? (
            <RefreshControl
              refreshing={state.refreshing}
              onRefresh={search.retry}
              colors={[colors.primary]}
              tintColor={colors.primary}
            />
          ) : undefined
        }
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
  header: {
    gap: Spacing.m,
    marginBottom: Spacing.l,
  },
  separator: {
    height: Spacing.m,
  },
  footer: {
    gap: Spacing.m,
    marginTop: Spacing.l,
  },
  center: {
    textAlign: "center",
  },
});
