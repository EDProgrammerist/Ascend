# Ascend

A personal habit tracker for iOS and Android built with Expo SDK 58, React Native, TypeScript and Expo Router. It works offline. The web layout is a browser preview. All fonts and artwork ship with the app.

## Getting started

Use Node 24. If you use nvm, run `nvm use` here.

```sh
npm ci
npm start
```

Press **i** to open Expo Go in Simulator or **w** to try the browser preview. A native build is the right place to test device authentication and notification delivery. On macOS with Xcode and CocoaPods installed, run `npx expo run:ios --configuration Release`. Use `npx expo run:android --variant release` with an Android development environment.


## Using Ascend

1. Create a local profile with a nickname and six-digit PIN. There is no account server or email reset. Pick from eight routines or start with a blank day.
2. Tap **+** on Today or Habits. Choose an icon, color and weekdays. Choose **Once** for a checkmark or **Count a goal** for a quantity such as six glasses. Turn on a local reminder if you like.
3. Tap a checkmark to toggle it or use the count controls. Tap the habit name to add a daily note, correct a past entry, see streaks, edit, archive or restore.
4. Use **Insights** to compare the last 7 or 30 days and open a calendar date. Scheduled days count toward the rate, including today. A streak breaks only after an unfinished scheduled day ends. Rest days and archived periods do not break it. Changes to a goal or schedule apply from the day of the edit.
5. **Profile** contains the PIN and biometric controls, lock, haptics, reminders, export and deletion. The app locks on a cold start and after one minute in the background.

## Data and limitations

- Each installation has one local journal. No cross-device sync, remote account, analytics SDK or network service is configured. Use the native app for personal data. An Expo Go project, a simulator installation and a web origin all have separate storage.
- The app uses [Expo Crypto](https://docs.expo.dev/versions/v58.0.0/sdk/crypto/) to encrypt the journal with AES-GCM. The native key incorporates the PIN and an installation secret stored through [Expo SecureStore](https://docs.expo.dev/versions/v58.0.0/sdk/securestore/). Biometric unlock is opt-in and uses a second, authentication-gated keychain entry. Changing your PIN disables biometric unlock until you opt in again. The web preview uses Web Crypto and a local salt on localhost or HTTPS. A short PIN does not provide strong protection against an attacker who can extract all browser data.
- Uninstalling or clearing data can destroy the journal. If you lose your PIN and can’t unlock with biometrics, the reset option deletes the local journal after confirmation. The JSON export includes readable personal data and notes. Store it privately. It is an export for your records, with no automatic restore or in-app import.
- Reminders are local and generic for privacy. They repeat at the chosen time even if you finish early. Delivery depends on OS permissions, scheduling and Focus settings. Ascend uses one scheduled request per daily habit or per selected weekday, with an app limit of 60 requests. The web preview omits reminders, biometric unlock and haptics.

## Development

```sh
npm run lint
npm run typecheck
npm test
npx expo-doctor
npx expo export --platform all
```

The source includes the native and browser tab layouts in `src/app/(tabs)`, the theme and shared controls in `src/components`, and scheduling, history, reminders, storage and export logic in `src/lib`. The tests use the built-in Node test runner.

## Artwork

The welcome, profile setup and unlock views share a six-second silent loop generated in Higgsfield from the supplied laptop illustration. The app plays the bundled [MP4](assets/typing.mp4) through Expo Video. It needs no network connection or Higgsfield credentials. A matching poster covers loading and playback errors. Reduce Motion keeps the original illustration on screen. The player is released when the app enters the background or the user leaves sign-in.

The seated mascot with a heart is a generated companion illustration based on the supplied reference. The app uses Fredoka, Nunito and Lucide. Retain the appropriate rights to the supplied character for distribution.
