# Flex Track (mobile)

Expo / React Native implementation of the **Flex Track** design (`design/project/Flex Track.dc.html`; the original Claude Design handoff, including the chat transcript, is in `design/`).
Android is the primary target; the same code runs on iOS and web.

- **Navigation:** Expo Router (`src/app`). Splash → Google sign-in → a four-tab shell (Home · Log · History · Profile). Workout details, Progress, the Exercise library and Exercise history open inside those tabs.
- **Data:** Firebase Auth (Google) + Firestore, one tree per user (`users/{uid}`). See `src/data/firebaseBackend.ts` and `firestore.rules`.
- **Demo mode:** when no Firebase config is present, the app uses an on-device backend that is seeded with the design's 10-week push/pull/legs history. It's useful for development and UI review.

## Run it

```bash
npm install
npm run web            # quickest preview (demo mode unless .env.local is set)
npx expo run:android   # development build (needed for native Google sign-in)
```

Expo Go **can't** run native Google sign-in, so use a development build (`npx expo run:android` or `eas build --profile development`).

Checks: `npm run typecheck`, `npx eslint .`, `npm test` (unit tests for the stats/date logic in `src/lib`).

## Firebase setup

1. Create a Firebase project. Add a **Web app** and copy its config into `.env.local` (template: `.env.example`).
2. **Authentication → Sign-in method → Google:** enable it. Copy the **Web client ID** into `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`.
3. Add an **Android app** with package `com.flextrack.app` (change it in `app.json` if needed) and register your debug/release **SHA-1** fingerprints (`npx expo run:android` prints the debug keystore; for EAS builds use `eas credentials`). Without the SHA-1, Google sign-in fails with `DEVELOPER_ERROR`.
4. **Firestore:** create a database, then deploy the rules: `firebase deploy --only firestore:rules`.
5. Rebuild the app. `EXPO_PUBLIC_*` variables are inlined at build time.

For iOS you'd also add `iosUrlScheme` (the reversed iOS client ID) to the `@react-native-google-signin/google-signin` plugin in `app.json`.

### Data model

```
users/{uid}                  unit, theme, weekStart, target
users/{uid}/workouts/{date}  { status: 'completed' | 'in-progress', exercises: [{ exId, sets: [{ w, r }] }] }
users/{uid}/exercises/{id}   custom exercises { name, cat, sec, archived }
```

Weights are always stored in **kg** (`w: 0` = bodyweight). The kg/lb setting only affects display and input. The built-in exercise catalog ships with the app (`src/lib/catalog.ts`).

Unsaved workout edits are drafts kept on the device (AsyncStorage). If a save fails, the Log screen shows the design's "Couldn't save. Your entries are kept on this device." banner with Retry.

## Code map

| Path | What |
| --- | --- |
| `src/app/` | Routes: `login`, `(app)/index` (Home), `log`, `history`, `profile`, `progress`, `details/[date]`, `library`, `exercise/[id]` |
| `src/state/store.ts` | App state and actions (ported from the prototype's component logic) |
| `src/lib/` | Pure logic: dates, formatting, stats/PRs/streaks, sample data, CSV export (unit-tested) |
| `src/data/` | Backend interface, with Firebase and demo implementations; Google sign-in; CSV share |
| `src/ui/` | Theme tokens (the design's oklch values converted to sRGB), Archivo fonts, icons, shared parts |
| `src/components/` | Tab bar, splash, overlays (toast, bottom sheets, confirm dialog) |
| `assets/fonts/` | Static Archivo instances cut from the variable font for each width/weight the design uses |

## Differences from the prototype

- Prototype-only chrome is gone: the device frame, the "Jump to screen" panel and the Tweaks controls. Loading and error states now come from real auth and network results.
- "Today" is the real current date. The greeting follows the device clock.
- Terms / Privacy links point at placeholder URLs (`src/app/login.tsx`).
- The Google button keeps the design's plain "G" mark, and the app icon is the "FT" mark. A real logo is still to come.
