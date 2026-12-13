import { useEffect, useReducer, useRef } from "react";

import { errorKindOf, isCancelled, type ApiErrorKind } from "@/api/errors";
import { SEARCH_PAGE_SIZE, searchArtworks, type Artwork } from "@/api/museum";
import {
  clearLastSearch,
  readLastSearch,
  writeLastSearch,
} from "@/db/last-search-repo";

/** Shorter words give thousands of weak matches and waste data. */
export const MIN_QUERY_LENGTH = 2;
/** D2: search runs after a 600 ms pause in typing, or at once on the Search button. */
export const SEARCH_DEBOUNCE_MS = 900;

export type SearchStatus = "idle" | "loading" | "success" | "empty" | "error";

export type SearchState = {
  /** What is in the text field right now. */
  text: string;
  /** The query the shown results belong to. */
  query: string;
  status: SearchStatus;
  items: Artwork[];
  total: number;
  error: ApiErrorKind | null;
  /** "Load more" has its own small state so a failure does not hide the results above it. */
  moreStatus: "idle" | "loading" | "error";
  moreError: ApiErrorKind | null;
  /** Re-running the same search keeps the old results visible while it loads. */
  refreshing: boolean;
  refreshError: ApiErrorKind | null;
  /** The user pressed Search with fewer than MIN_QUERY_LENGTH letters. */
  tooShort: boolean;
  /** E3: when the shown results were fetched, if they come from the last visit. */
  restoredAt: Date | null;
};

type Action =
  | { type: "typed"; text: string }
  | { type: "tooShort" }
  | { type: "cleared" }
  | { type: "started"; query: string; keepItems: boolean }
  | { type: "loaded"; query: string; total: number; items: Artwork[] }
  | { type: "failed"; error: ApiErrorKind; keepItems: boolean }
  | { type: "moreStarted" }
  | { type: "moreLoaded"; total: number; items: Artwork[] }
  | { type: "moreFailed"; error: ApiErrorKind };

export const initialSearchState: SearchState = {
  text: "",
  query: "",
  status: "idle",
  items: [],
  total: 0,
  error: null,
  moreStatus: "idle",
  moreError: null,
  refreshing: false,
  refreshError: null,
  tooShort: false,
  restoredAt: null,
};

/**
 * E3 Continue: start where the user left off. The last results come from
 * SQLite — no request, so they appear at once and also without a network.
 */
export function restoreLastSearch(): SearchState {
  try {
    const last = readLastSearch();
    if (!last) return initialSearchState;
    return {
      ...initialSearchState,
      text: last.query,
      query: last.query,
      status: last.items.length > 0 ? "success" : "empty",
      items: last.items,
      total: last.total,
      restoredAt: last.savedAt,
    };
  } catch {
    return initialSearchState; // nothing to continue: start fresh
  }
}

/** Pure state machine (D8): every request moves through loading → success | empty | error. */
export function searchReducer(state: SearchState, action: Action): SearchState {
  switch (action.type) {
    case "typed":
      return { ...state, text: action.text, tooShort: false };
    case "tooShort":
      return { ...state, tooShort: true };
    case "cleared":
      return { ...initialSearchState };
    case "started":
      return action.keepItems
        ? { ...state, refreshing: true, refreshError: null }
        : {
            ...state,
            query: action.query,
            status: "loading",
            items: [],
            total: 0,
            error: null,
            moreStatus: "idle",
            moreError: null,
            refreshing: false,
            refreshError: null,
            restoredAt: null, // a different search: the old results are gone
          };
    case "loaded":
      return {
        ...state,
        query: action.query,
        status: action.items.length === 0 ? "empty" : "success",
        items: action.items,
        total: action.total,
        error: null,
        moreStatus: "idle",
        moreError: null,
        refreshing: false,
        refreshError: null,
        restoredAt: null, // fresh from the museum now
      };
    case "failed":
      return action.keepItems
        ? { ...state, refreshing: false, refreshError: action.error }
        : { ...state, status: "error", error: action.error, refreshing: false };
    case "moreStarted":
      return { ...state, moreStatus: "loading", moreError: null };
    case "moreLoaded": {
      // The museum's paging can shift between requests; never show a work twice.
      const known = new Set(state.items.map((a) => a.id));
      const fresh = action.items.filter((a) => !known.has(a.id));
      // If a page comes back empty, stop offering "Load more" (total was optimistic).
      const total = fresh.length === 0 ? state.items.length : action.total;
      return {
        ...state,
        items: [...state.items, ...fresh],
        total,
        moreStatus: "idle",
        moreError: null,
      };
    }
    case "moreFailed":
      return { ...state, moreStatus: "error", moreError: action.error };
  }
}

/**
 * ViewModel for the Search screen (MVVM). It owns the search state and talks
 * to api/museum.ts; the screen only renders `state` and calls the actions.
 */
export function useArtworkSearch() {
  const [state, dispatch] = useReducer(
    searchReducer,
    undefined,
    restoreLastSearch,
  );

  // C8: one AbortController per running request. Starting a new search aborts
  // the old one, so a slow answer for "ca" can never overwrite the results for "cat".
  const searchRequest = useRef<AbortController | null>(null);
  const moreRequest = useRef<AbortController | null>(null);

  const runSearch = async (raw: string) => {
    const query = raw.trim();
    if (query.length < MIN_QUERY_LENGTH) {
      dispatch({ type: "tooShort" });
      return;
    }
    // Same words as the results on screen → refresh them in place instead of
    // blanking the list (the old results stay useful if the network fails).
    const keepItems = query === state.query && state.items.length > 0;

    searchRequest.current?.abort();
    moreRequest.current?.abort();
    const controller = new AbortController();
    searchRequest.current = controller;

    dispatch({ type: "started", query, keepItems });
    try {
      const page = await searchArtworks(
        query,
        0,
        SEARCH_PAGE_SIZE,
        controller.signal,
      );
      if (searchRequest.current !== controller) return; // a newer search has started
      dispatch({ type: "loaded", query, ...page });
    } catch (error) {
      if (isCancelled(error) || searchRequest.current !== controller) return;
      dispatch({ type: "failed", error: errorKindOf(error), keepItems });
    }
  };

  const loadMore = async () => {
    const canLoad =
      state.status === "success" && state.items.length < state.total;
    // The ref check also blocks a second fast tap before the next render.
    if (!canLoad || moreRequest.current) return;
    const controller = new AbortController();
    moreRequest.current = controller;
    dispatch({ type: "moreStarted" });
    try {
      const page = await searchArtworks(
        state.query,
        state.items.length,
        SEARCH_PAGE_SIZE,
        controller.signal,
      );
      if (controller.signal.aborted) return; // a new search replaced these results
      dispatch({ type: "moreLoaded", ...page });
    } catch (error) {
      if (!isCancelled(error))
        dispatch({ type: "moreFailed", error: errorKindOf(error) });
    } finally {
      if (moreRequest.current === controller) moreRequest.current = null;
    }
  };

  const setText = (text: string) => {
    dispatch({ type: "typed", text });
    if (text.trim().length === 0) {
      // Emptying the field cancels everything and goes back to the start screen.
      searchRequest.current?.abort();
      moreRequest.current?.abort();
      searchRequest.current = null;
      moreRequest.current = null;
      dispatch({ type: "cleared" });
      try {
        clearLastSearch();
      } catch {
        // Not worth bothering the user about.
      }
    }
  };

  // D2: search after a pause in typing. Each keystroke restarts the timer, so
  // typing "landscape" sends one request, not nine.
  useEffect(() => {
    const query = state.text.trim();
    if (query.length < MIN_QUERY_LENGTH || query === state.query) return;
    const timer = setTimeout(() => void runSearch(query), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
    // runSearch is re-created every render; the timer only cares about the text.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.text, state.query]);

  // E3: remember every new result list (first page and each "load more").
  // Results that were just restored are not written back, so their time stays true.
  useEffect(() => {
    if (
      state.restoredAt ||
      (state.status !== "success" && state.status !== "empty")
    )
      return;
    try {
      writeLastSearch(state.query, state.total, state.items);
    } catch {
      // Remembering is a convenience; failing to remember must not break searching.
    }
  }, [state.status, state.query, state.total, state.items, state.restoredAt]);

  // Leaving the screen for good cancels whatever is still running.
  useEffect(
    () => () => {
      searchRequest.current?.abort();
      moreRequest.current?.abort();
    },
    [],
  );

  return {
    state,
    hasMore: state.status === "success" && state.items.length < state.total,
    setText,
    /** The Search button / keyboard key: no waiting. */
    submit: () => void runSearch(state.text),
    /** Run one of the suggested words. */
    searchFor: (word: string) => {
      dispatch({ type: "typed", text: word });
      void runSearch(word);
    },
    loadMore: () => void loadMore(),
    /** Try again after an error, or update results shown from an earlier visit. */
    retry: () => void runSearch(state.query || state.text),
  };
}
