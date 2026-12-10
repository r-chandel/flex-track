# Flex Track

**Every rep counts.** Flex Track is a mobile workout log for strength training. Log your sets in a few taps, pick up where you left off last session, and see how your training adds up over the weeks.

Built with Expo and React Native for Android first; the same code runs on iOS and the web.

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/home.png" width="220" alt="Home screen with today's workout, weekly progress and a training insight"><br><sub>Home</sub></td>
    <td align="center"><img src="docs/screenshots/log.png" width="220" alt="Logging Bench Press with last session's sets shown above the inputs"><br><sub>Log a workout</sub></td>
    <td align="center"><img src="docs/screenshots/progress.png" width="220" alt="Progress dashboard with consistency stats, volume bars and muscle groups"><br><sub>Progress</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/workout-details.png" width="220" alt="Workout details for one day, listing every exercise and set"><br><sub>Workout details</sub></td>
    <td align="center"><img src="docs/screenshots/history.png" width="220" alt="Calendar of logged workouts with the selected day's summary"><br><sub>History</sub></td>
    <td align="center"><img src="docs/screenshots/exercise-history.png" width="220" alt="One exercise's top-set chart and every session, with PRs marked"><br><sub>Exercise history</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/sign-in.png" width="220" alt="Sign-in screen with Continue with Google"><br><sub>Sign in</sub></td>
    <td align="center"><img src="docs/screenshots/profile.png" width="220" alt="Profile with weekly target, units, theme and data export"><br><sub>Profile & settings</sub></td>
    <td align="center"><img src="docs/screenshots/home-light.png" width="220" alt="Home screen in the light theme"><br><sub>Light theme</sub></td>
  </tr>
</table>

## Features

- **Fast logging.** Search exercises as you type, or tap one of your most frequent ones. Weight and reps are edited in place, and you never leave the Log screen.
- **Last time, right there.** When you add an exercise you see what you did last session, and one tap copies those sets in to adjust.
- **Any day.** Log today, go back to a past day, or pick a date from the calendar. Unsaved changes are kept on the device until you save.
- **Home at a glance.** Today's workout, your week against a target number of training days, strength trends against last week, sets per muscle group, recent personal records, and a nudge such as "You haven't trained legs in 6 days."
- **Progress dashboard.** Pick a period from 7 days to all time to see workout days, streaks at your weekly target, training volume, muscle-group balance, per-exercise charts with estimated 1RM, and records.
- **History.** A month calendar of every workout, full details for any day, and a history page for each exercise with PRs marked.
- **Exercise library.** 28 common exercises grouped by muscle, plus your own custom exercises, which you can edit or archive.
- **Your data.** Choose kg or lb, light, dark or system theme, and whether weeks start on Monday or Sunday. Export everything as CSV, or delete your account and all its data.

## Tech stack

- [Expo](https://expo.dev) (SDK 58) and React Native, with [Expo Router](https://docs.expo.dev/router/introduction/) for navigation
- TypeScript throughout
- [Firebase](https://firebase.google.com) Authentication (Google sign-in) and Cloud Firestore
- [`@react-native-google-signin/google-signin`](https://github.com/react-native-google-signin/google-signin) for the native Google account picker
- [Archivo](https://fonts.google.com/specimen/Archivo), with static instances cut from the variable font for each width and weight the UI uses

## Getting started

You need Node.js 22.13 or newer.

```bash
git clone https://github.com/r-chandel/flex-track.git
cd flex-track
npm install
npm run web
```

Without Firebase configured, the app runs in **demo mode**. Sign in with the demo account and you get ten weeks of sample workouts, stored only on your device. It's the quickest way to try the app or work on the UI.

### Running on Android

Google sign-in uses native code, so the app needs a [development build](https://docs.expo.dev/develop/development-builds/introduction/); Expo Go can't run it.

```bash
npx expo run:android            # build and run locally (needs the Android SDK)
# or
npx eas-cli@latest build --profile development --platform android
```

## Firebase setup

1. Create a project in the [Firebase console](https://console.firebase.google.com) and add a **Web app**. Copy `.env.example` to `.env.local` and fill in the values from the web app's config.
2. In **Authentication → Sign-in method**, enable **Google**. Copy the **Web client ID** into `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`.
3. Add an **Android app** with the package name from `app.json` (`com.flextrack.app` by default), and register the SHA-1 fingerprint of each signing key you use. Without it, Google sign-in fails with `DEVELOPER_ERROR`. Download the app's `google-services.json` and put it in the project root, next to `package.json`; `app.config.ts` picks it up automatically, and it's gitignored. For [EAS builds](https://docs.expo.dev/eas/environment-variables/), upload it as a file-type environment variable named `GOOGLE_SERVICES_JSON` instead.
4. Create a **Cloud Firestore** database and deploy the security rules:
   ```bash
   firebase deploy --only firestore:rules
   ```
5. Rebuild the app. `EXPO_PUBLIC_*` values are read at build time.

For iOS, also add your reversed iOS client ID as `iosUrlScheme` in the `@react-native-google-signin/google-signin` plugin entry in `app.json`.

### Data model

Each user can only read and write their own documents (see `firestore.rules`).

```
users/{uid}                    settings: unit, theme, weekStart, target
users/{uid}/workouts/{date}    { status: "completed" | "in-progress",
                                 exercises: [{ exId, sets: [{ w, r }] }] }
users/{uid}/exercises/{id}     custom exercises: { name, cat, sec, archived }
```

`{date}` is `YYYY-MM-DD`. Weights are always stored in kilograms; `w: 0` means bodyweight. The unit setting only changes how weights are shown and entered. The built-in exercise catalog ships with the app.

## Development

| Command | What it does |
| --- | --- |
| `npm run web` | Start the dev server and open the app in a browser |
| `npm run android` | Build and run on an Android device or emulator |
| `npm run typecheck` | Type-check the project |
| `npx eslint .` | Lint |
| `npm test` | Unit tests for the stats, date and CSV logic |

### Project structure

```
src/
  app/          Screens and navigation (Expo Router)
    login.tsx     Sign-in
    (app)/        Signed-in tabs: index (Home), log, history, profile,
                  progress, library, details/[date], exercise/[id]
  components/   Tab bar, splash screen, toasts, bottom sheets, dialogs
  state/        App state and actions
  data/         Backend interface with Firebase and demo implementations,
                Google sign-in, CSV export
  lib/          Pure logic: dates, formatting, stats, records, streaks (unit-tested)
  ui/           Theme colors, fonts, icons and shared UI components
assets/         App icon, splash image and fonts
```

## Contributing

Issues and pull requests are welcome. Before opening a pull request, please run `npm run typecheck`, `npx eslint .` and `npm test`.
