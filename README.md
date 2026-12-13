# Pocket Gallery

A mobile app for exploring the open collection of the Cleveland Museum of Art:
search artworks, look at the pictures big, read about the works and save your
favourites so they open without a network.

Built with React Native and **Expo SDK 58** (Expo Router, expo-sqlite + Drizzle).
UI Programming course assignment, Savonia, autumn 2026.

## How to run

You need a current LTS version of Node.js (developed with Node 22) and the
**Expo Go** app for **SDK 58** on an Android or iOS phone (Google Play /
App Store, or https://expo.dev/go).

```bash
npm install
npx expo start
```

Scan the QR code with Expo Go (Android) or the camera (iOS). The phone and the
computer must be on the same network.

If the phone cannot reach the computer (for example when developing inside WSL,
or on a network that isolates devices), use a tunnel instead:

```bash
npx expo start --tunnel
```

If Expo Go reports a missing native module, update Expo Go to the SDK 58 version
and clear its cache, then run `npx expo start -c`.

## What the app does

| Tab / screen | What it does |
|---|---|
| Search | Type a word: results with picture, title and artist; "Load 20 more"; Save on each card; the last search comes back after a restart (Continue). |
| Detail | Big picture, title, artist, date, all facts the museum has (missing facts are hidden), description and source. Save / Remove. |
| Full screen | Tap the picture on the detail screen: the comfort view, black background, "Zoom in 2×" and "Close" buttons. |
| Saved | Saved works, stored on the phone with their picture: they open in airplane mode. Remove with Undo. |
| Settings | High contrast and Data saver, stored on the phone. |

Data: [Cleveland Museum of Art Open Access API](https://openaccess-api.clevelandart.org/), CC0.
No account and no API key are needed.

## Project structure (MVVM)

| Folder | Layer | Contents |
|---|---|---|
| `src/app` | View (routes) | Expo Router files; each one only re-exports a screen |
| `src/screens`, `src/components` | View | What is drawn. No `fetch` and no SQL here |
| `src/hooks` | ViewModel | State and actions for the screens |
| `src/api` | Model | The only code that talks to the museum |
| `src/db` | Model | SQLite tables (Drizzle) and picture files on the phone |
| `src/constants/theme.ts` | Style | Colours, text sizes, spacing, touch targets |
| `drizzle/` | Model | SQL migrations, applied at start-up |

## Useful commands

```bash
npx tsc --noEmit          # typecheck
npx expo lint             # lint
npx drizzle-kit generate  # new migration after changing src/db/schema.ts
```
