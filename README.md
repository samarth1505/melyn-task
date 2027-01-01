# Melyn Community Notices

A React Native + TypeScript (Expo SDK 58) app for community notices, built for First Nations communities. Four screens — **Login**, **Notices list**, **Notice detail**, **Stats**. There is no backend: an in-app mock API serves `src/data/notices.json` with keyset paging, a 400–900 ms delay, and ~1-in-5 injected failures so every loading / error / offline state is reachable.

## How to run

### Prerequisites

- **Node.js** `^22.13`, `^24.3` or `>=26` (Expo SDK 58's requirement), plus npm.
- **Expo Go for SDK 58** on the device, simulator or emulator. The store version of Expo Go only runs the _latest_ Expo SDK; if it has moved past 58, see [If the store Expo Go is newer than SDK 58](#if-the-store-expo-go-is-newer-than-sdk-58).
- Optional: **Android Studio** (emulator, `adb`) and/or **Xcode** on a Mac (iOS simulator, dev builds).

```bash
npm install        # also installs the Husky git hooks
npx expo start     # starts Metro and prints a QR code
```

**Sign in:** any valid 10-digit US/Canadian number (the `+1` is fixed), then the code **`123456`**, which is also shown on the login screen. Different numbers are different users with separate read state.

### Android

**Emulator (Android Studio)**

1. Start an emulator in Android Studio (Device Manager).
2. Run `npx expo start` and press **`a`**. Expo CLI installs the matching Expo Go if needed and opens the app.
3. If the emulator can't reach Metro, run `adb reverse tcp:8081 tcp:8081` and open `exp://127.0.0.1:8081` in Expo Go.

**Physical Android phone**

1. Install **Expo Go** from the Play Store. Check it supports SDK 58 (Expo Go → Settings shows the supported SDK). If it doesn't, install the SDK 58 APK from <https://expo.dev/go>.
2. **Same Wi-Fi as your computer:** run `npx expo start` and scan the QR code with Expo Go's **Scan QR code**.
3. **Different network, or a firewall blocks it:** run `npx expo start --tunnel` and scan again. The first run may offer to install `@expo/ngrok`.
4. **Over USB instead:** enable _Developer options → USB debugging_, connect the phone, confirm it shows in `adb devices`, run `adb reverse tcp:8081 tcp:8081`, then `npx expo start` and press **`a`**.

### iOS

**Simulator (Mac with Xcode)**

1. Run `npx expo start` and press **`i`**. Expo CLI boots a simulator, installs the matching Expo Go and opens the app.

**Physical iPhone**

1. Install **Expo Go** from the App Store (it must support SDK 58).
2. Put the iPhone on the **same Wi-Fi** as your computer, run `npx expo start`, and scan the QR code with the **Camera** app. It opens in Expo Go. Use `npx expo start --tunnel` if the network blocks local connections.
3. Older Expo Go versions can't be installed on a physical iPhone, so if the App Store version is newer than SDK 58, use the dev build below.

### If the store Expo Go is newer than SDK 58

SDK 59 is expected in early January 2027; store Expo Go will then reject this SDK 58 app with "Project is incompatible with this version of Expo Go". Options:

- **Simulator / emulator / Android phone:** install the SDK 58 Expo Go from <https://expo.dev/go>. On Android, after a cold boot reinstall it with `adb install -r <Expo-Go-58 apk>`.
- **Dev build (no Expo Go at all):**
  - Android: `npm run android:native` (emulator), or `npm run android:native -- --device` (USB phone). Needs Android Studio's SDK and JDK 17.
  - iOS: `npm run ios:native` (simulator), or `npm run ios:native -- --device` (USB iPhone with _Developer Mode_ on). Needs Xcode; the first run may ask you to pick a signing team in Xcode (a free Apple ID works).
  - Native `ios/` and `android/` folders are generated locally and gitignored.

### Useful switches

- **Failure injection:** about 1 in 5 `listNotices` / `getNotice` requests fail, so the error, retry and offline states are visible (`listNoticeRefs`, used for badges and mark-all, never fails). Toggle it in **Stats → Developer → Simulate failures**, or set the start-up default with `EXPO_PUBLIC_MOCK_FAILURES_ENABLED=true|false` (see `.env.example`; default `true`).
- **Several Expo projects at once?** Give each its own Metro port: `npx expo start --port <n>`, then `adb reverse tcp:<n> tcp:<n>` on Android.
- **Checks:** `npm run check` = typecheck + lint + tests (144 tests). The git hooks run lint, format and related tests on commit, and the full check on push.

## Screenshots

| Login                                         | OTP                                       | List (priority / read / unread)                                 | Filter + badges                                     |
| --------------------------------------------- | ----------------------------------------- | --------------------------------------------------------------- | --------------------------------------------------- |
| ![Login](docs/screenshots/01-login-phone.png) | ![OTP](docs/screenshots/02-login-otp.png) | ![List](docs/screenshots/03-list-high-priority-read-unread.png) | ![Filter](docs/screenshots/04-filter-emergency.png) |

| Expired rows                                     | Stale banner                                   | Mark-all toast (Undo)                                         | Detail                                           |
| ------------------------------------------------ | ---------------------------------------------- | ------------------------------------------------------------- | ------------------------------------------------ |
| ![Expired](docs/screenshots/05-list-expired.png) | ![Stale](docs/screenshots/06-stale-banner.png) | ![Mark all read](docs/screenshots/07-mark-all-read-toast.png) | ![Detail](docs/screenshots/09-detail-normal.png) |

| Detail · broken image                                        | Detail · empty body                                      | Stats                                   | Error fallback                                            |
| ------------------------------------------------------------ | -------------------------------------------------------- | --------------------------------------- | --------------------------------------------------------- |
| ![Broken image](docs/screenshots/10-detail-broken-image.png) | ![Empty body](docs/screenshots/11-detail-empty-body.png) | ![Stats](docs/screenshots/12-stats.png) | ![Error fallback](docs/screenshots/13-error-fallback.png) |

Retaken after the CR-001 restyle in Expo Go 58 on the Android Pixel\_10 emulator; `14-ios-login.png` is the same build on the iPhone 17 simulator. The load-more inline error is covered by automated tests (`useNoticesFeed`) but was flaky to screenshot in the emulator, which auto-retries on the next scroll.

## Decisions and trade-offs

**Stack.** Expo Router with a `Stack.Protected` auth gate; TanStack Query v5 (`useInfiniteQuery`) + `PersistQueryClientProvider` over AsyncStorage; Zustand (one store per concern) with expo-secure-store for the session; FlashList v2; NativeWind; expo-image; sonner-native. Feature folders with layers inside (`api` / `state` / `hooks` / UI) and thin route files in `app/`. The mock API sits behind a `NoticesApi` interface so a real client can replace it.

**Key deviations from the PRD** (full list in the [Appendix](#appendix)):

- **Sentry removed** (owner decision) — a levelled logger + an app-wide error boundary replace it. The Stats screen's hidden **Trigger test error** (long-press the version label) throws in render to prove the boundary; the fallback has friendly copy and a "Try again" that re-mounts the route.
- **Stats metrics are minimal and session-local** (in memory): request count, failure rate, average latency, last successful sync. No p95, cache-hit ratio, or persisted history.
- **FlashList v2** (not `FlatList`) and **opaque keyset cursor** (not page numbers) — same intent, stable under ties.
- **Expired notices are shown**, tagged and sorted last, rather than hidden — hiding would drop a third of today's data.
- **The "MOCK: use code 123456" hint is always visible** so reviewers can sign in without SMS (would be `__DEV__`-only in a real build).
- **Relative times are hand-rolled English on Hermes.** Expo Go 58's Hermes ships no `Intl.RelativeTimeFormat`, so `formatRelativeTime` and the row/banner helper `formatNoticeDate` use plain English strings ("2 h ago").

## Design (CR-001)

The look is a presentation-only restyle ([`CR-001-visual-polish.md`](CR-001-visual-polish.md)); behaviour, data, API, navigation and state are unchanged. [`DESIGN.md`](DESIGN.md) is the visual source of truth, [`PRODUCT.md`](PRODUCT.md) the audience and tone. Both are implemented through one file, `src/shared/theme/tokens.ts`, which feeds `tailwind.config.ts`.

- **Warm, calm, one loud voice.** Warm paper ground, white cards with one very soft shadow, deep river-teal actions. Only emergency may be saturated; high priority is a quieter amber. One marker set per row (tag plus faint card tint); read/unread is weight plus a dot, never colour alone. No red unread badge.
- **Atkinson Hyperlegible** (`@expo-google-fonts/atkinson-hyperlegible`), loaded behind the splash gate with the system font as fallback. It ships Regular and Bold only, so "semibold" renders as Bold.
- **Icons:** `@expo/vector-icons` (Ionicons), decorative and hidden from screen readers.
- **Motion** (Reanimated 4): press scale 0.98, a first-screenful staggered entrance (never on pagination or refresh), a read transition when you come back from a notice, chip highlight and count changes, and a slow skeleton pulse (also the shimmer over the detail image while it loads). Ease-out only, and every animation is off or instant under the OS Reduce Motion setting.
- **Row dates** are relative up to 7 days ("2 h ago", "3 d ago"), then absolute; detail keeps the full date.
- **No hard-coded colours:** an ESLint rule bans hex/`rgb()` literals outside `tokens.ts`.
- **Accessibility:** every text pair is at least 4.5:1 (checked; see the PR), 44 pt targets, layout holds at the largest text size.
- **Toast actions on TalkBack:** sonner-native's toast positioner is 0 pt tall (its toasts are absolutely positioned), and Android leaves views outside their parent's bounds out of the accessibility tree, so Undo/Retry could not be focused. The `<Toaster/>` now gives the positioner real height (`positionerStyle`), and action toasts stay up ~10 s while a screen reader is on. Toasts fade rather than slide, so TalkBack's focus outline lands on the drawn button.
- **Detail image** is an inset card with all four corners rounded (16, like the list cards); loading, failed and skeleton states share that shape.
- Impeccable 4.13.22 is installed at project level (`.claude/`, added in its own PR) as a design-review checklist for native (web-only modes are unused).

## Before shipping

- **Tests:** screen-level component/integration tests plus end-to-end flows (e.g. Maestro). The current 144 tests cover the data/state layers, list states, auth, detail states, and metrics aggregation.
- **Crash reporting:** Sentry with source-map upload and release health (native crash reporting needs a dev build, not Expo Go).
- **Delivery:** EAS Build + EAS Update and CI (typecheck, lint, tests) on pull requests.
- **EAS preview APK / store builds** so reviewers don't need Expo Go (also removes the SDK-version problem above). A deliberate non-goal for now.
- **Monitoring and alerts** on crash-free sessions and API failure rate.
- **Real auth:** server-issued OTP over SMS, rate limiting, opaque server-issued user ids, token refresh.
- **Accessibility audit** on real devices with VoiceOver and TalkBack.

## With more time

- Persist metrics history; add p95 latency and cache-hit ratio.
- Push notifications for emergency notices.
- Localisation; an offline indicator driven by NetInfo as well as request failure.
- Dark mode.
- Haptics: light feedback on chip select and Mark all as read (CR-001 §5.5; skipped for now, no `expo-haptics`).
- Gate the "MOCK: use code 123456" hint behind `__DEV__` and ship an EAS preview build for reviewers.

## What to test first

1. Mock API paging and filtering — cursor, ties, and the future-dated / expired rules.
2. Read-state persistence and per-user isolation.
3. Stale-banner logic — `isStale = hasData && lastFailureAt > lastSuccessAt`.
4. Mark-all-read scope (covers unloaded pages, via `listNoticeRefs`) and Undo.
5. OTP validation and phone normalisation.
6. Metrics aggregation from `apiEvents` and the error boundary.

---

## Appendix

### The six data edge cases

| Case                                         | Behaviour                                                                                                                                                     |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Very long title (`ntc_0004`)                 | List clamps to 2 lines; detail shows it in full.                                                                                                              |
| Empty body (`ntc_0008`)                      | List omits the preview line; detail shows "No further details provided." (this record still has an image).                                                    |
| Expired notices (15)                         | Shown, tagged "Expired", muted, and **sorted after all active notices** (emergency included).                                                                 |
| No image (`ntc_0004` + 17 others)            | The image block is omitted entirely.                                                                                                                          |
| Broken image (`ntc_0016`, `example.invalid`) | The inset 2:1 image card shows "Image unavailable" — no crash, no retry loop, no layout jump.                                                                 |
| Future-dated (`ntc_0020`)                    | Treated as not yet published and **excluded everywhere** (list, unread counts, by-id returns not-found). 44 of 45 notices are visible. Uses the device clock. |

### List ordering and unread badges

- **Ordering:** active notices first, then expired, each group newest-first; ties are broken by `id` so keyset paging is stable. Titles are **not** unique (the same title can appear twice) — rows are keyed by `id`, never title.
- **Unread badges and mark-all-read** are computed from `listNoticeRefs` (the full dataset), not just loaded pages, so badges are accurate before scrolling and mark-all covers unloaded pages. Badges hide at 0 and cap at "99+". Mark-all is scoped to the selected category and offers Undo.

### Stale / offline behaviour (PRD F4)

- Per-feed health is tracked in an in-memory store (`list/state/feedHealthStore.ts`), reset on app restart. `isStale = hasData && lastFailureAt > lastSuccessAt`; the persisted cache's `dataUpdatedAt` counts as a success, so a restored-offline feed goes stale only when its launch refetch fails.
- A failed refresh **keeps the saved list** and shows the banner "Showing saved notices · Updated 2 min ago. May be out of date." with Retry; it clears on the next success.
- A **load-more** failure alone shows only the inline footer error + Retry — never the banner (the loaded pages are still fresh).
- With **no data and a failure**, the user sees a full-screen error with Retry. NetInfo is not used; offline is inferred from request failure (`networkMode: 'always'`).

### Privacy and the hashed-id limitation

`userId = SHA-256('melyn-mock-v1:' + E.164)`. This keeps read state across logout/login without storing the phone, and never uses the phone as a query key. The full phone number lives only in the login hook's memory; the session persists only `userId` + `phoneLast4`, and logs are redacted. **Limitation:** a salted SHA-256 of a 10-digit number is brute-forceable, so it is only acceptable as an on-device key — a real backend would issue opaque user ids.

### Conventions

- **React Compiler is on.** Any function that calls a hook must be named `use…`, and Zustand stores are `useXStore` (a non-`use` name gets memoised and breaks hooks — this crashed an early build). Outside React, use `useXStore.getState()`. An ESLint `no-restricted-syntax` rule enforces it.
- **No `Intl.*` at module top level.** Construct formatters lazily inside functions with a `formatDate` fallback — Hermes lacks some `Intl` constructors (`RelativeTimeFormat`), and an eager top-level build crashes the app on import.
- **Git hooks are mandatory.** pre-commit: ESLint (`--max-warnings=0`) + Prettier + related Jest tests on staged files, then `tsc --noEmit`. pre-push: full `npm run check`. Never `--no-verify`.
- **Accessibility is built in:** 44 pt touch targets, labels on rows/chips/actions, and priority / read / expired state conveyed by tag + icon + weight, never colour alone.
