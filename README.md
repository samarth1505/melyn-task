# Melyn Community Notices

A React Native + TypeScript app (Expo SDK 58) for community notices: a login, a filterable notices list, a notice detail screen and a Settings page (which also shows session stats). It is a hiring take-home, so there is **no backend**: an in-app mock API serves `src/data/notices.json` (45 notices) with paging, a 400–900 ms delay and injected failures (about 1 in 5 list/detail requests), so every loading, error and offline state can be reached.

This README separates what is **built** (sections 1–3) from what is only **proposed** (section 4).

## Screenshots

Taken in Expo Go 58: Android Pixel_10 emulator, plus the iPhone 17 simulator for the two iOS images. Expo Go's floating developer button is visible in some images; it is Expo Go only and does not exist in a real build. All images are in [`docs/screenshots/`](docs/screenshots/).

| Login                                         | OTP                                       | List                                                            | Emergency filter                                    |
| --------------------------------------------- | ----------------------------------------- | --------------------------------------------------------------- | --------------------------------------------------- |
| ![Login](docs/screenshots/01-login-phone.png) | ![OTP](docs/screenshots/02-login-otp.png) | ![List](docs/screenshots/03-list-high-priority-read-unread.png) | ![Filter](docs/screenshots/04-filter-emergency.png) |

| Expired notices                                  | Stale banner                                   | Mark all as read (Undo)                                       | More actions sheet                                   |
| ------------------------------------------------ | ---------------------------------------------- | ------------------------------------------------------------- | ---------------------------------------------------- |
| ![Expired](docs/screenshots/05-list-expired.png) | ![Stale](docs/screenshots/06-stale-banner.png) | ![Mark all read](docs/screenshots/07-mark-all-read-toast.png) | ![Sheet](docs/screenshots/15-more-actions-sheet.png) |

| Load-more error                                             | Detail                                           | Detail: broken image                                         | Detail: empty body                                       |
| ----------------------------------------------------------- | ------------------------------------------------ | ------------------------------------------------------------ | -------------------------------------------------------- |
| ![Load more error](docs/screenshots/16-load-more-error.png) | ![Detail](docs/screenshots/09-detail-normal.png) | ![Broken image](docs/screenshots/10-detail-broken-image.png) | ![Empty body](docs/screenshots/11-detail-empty-body.png) |

| Settings                                   | Error screen                                              | iOS: login                                      | iOS: list                                     |
| ------------------------------------------ | --------------------------------------------------------- | ----------------------------------------------- | --------------------------------------------- |
| ![Settings](docs/screenshots/12-stats.png) | ![Error fallback](docs/screenshots/13-error-fallback.png) | ![iOS login](docs/screenshots/14-ios-login.png) | ![iOS list](docs/screenshots/17-ios-list.png) |

## 1. How to run it

### Prerequisites

- **Node.js** `^22.13`, `^24.3` or `>=26` (Expo SDK 58's requirement) and npm.
- **Expo Go for SDK 58** on the device, simulator or emulator. The store version of Expo Go only runs the _latest_ Expo SDK, so if it has moved past 58 see [If the store Expo Go is newer than SDK 58](#if-the-store-expo-go-is-newer-than-sdk-58).
- For emulators/simulators: **Android Studio** (emulator, `adb`) and/or **Xcode** on a Mac (iOS simulator).

```bash
npm install        # also installs the Husky git hooks
npx expo start     # starts Metro and prints a QR code
```

**Sign in:** any valid 10-digit US/Canadian number (the `+1` is fixed), then the code **`123456`** (also shown on the login screen, because there is no real SMS). Different numbers are different users, each with their own read state.

### Android emulator

1. Start an emulator in Android Studio (Device Manager).
2. Run `npx expo start` and press **`a`**. Expo CLI installs the matching Expo Go if needed and opens the app.
3. If the emulator cannot reach Metro, run `adb reverse tcp:8081 tcp:8081` and open `exp://127.0.0.1:8081` in Expo Go.

### iOS simulator (Mac with Xcode)

1. Run `npx expo start` and press **`i`**. Expo CLI boots a simulator, installs the matching Expo Go and opens the app.

### Physical devices

- **Android phone:** install Expo Go (it must support SDK 58; otherwise install the SDK 58 APK from <https://expo.dev/go>), then scan the QR code on the same Wi-Fi. Use `npx expo start --tunnel` if the network blocks it, or connect over USB with debugging on and `adb reverse tcp:8081 tcp:8081`.
- **iPhone:** install Expo Go from the App Store (it must support SDK 58), put the phone on the same Wi-Fi and scan the QR code with the Camera app. `--tunnel` works here too. An older Expo Go cannot be installed on a physical iPhone, so if the store version is newer than SDK 58 use a dev build (below).

### If the store Expo Go is newer than SDK 58

SDK 59 is expected in early January 2027; the store Expo Go will then reject this app with "Project is incompatible with this version of Expo Go". Options:

- **Simulator / emulator / Android phone:** install the SDK 58 Expo Go from <https://expo.dev/go>. On Android, after a cold boot, reinstall it with `adb install -r <Expo-Go-58 apk>`.
- **Dev build (no Expo Go):** `npm run android:native` or `npm run ios:native` (add `-- --device` for a USB-connected phone). These need Android Studio's SDK and JDK 17, or Xcode (the first iOS run may ask you to pick a signing team; a free Apple ID works). Native `ios/` and `android/` folders are generated locally and gitignored.

### Useful switches and commands

- **Failure injection is on by default.** About 1 in 5 `listNotices` / `getNotice` requests fail so you can see the error, retry and offline states (`listNoticeRefs`, which feeds unread counts and mark-all, never fails). Toggle it in **Settings → Developer → Simulate failures**, or set the start-up default with `EXPO_PUBLIC_MOCK_FAILURES_ENABLED=true|false` (see `.env.example`).
- **Running several Expo projects?** Give each its own Metro port: `npx expo start --port <n>`, then `adb reverse tcp:<n> tcp:<n>` on Android.
- **`npm run check`** = typecheck + lint + tests (28 suites, 189 tests). Git hooks run lint, Prettier and related tests on commit, and the full check on push.

## 2. Main design decisions and trade-offs

### Part 1: the data edge cases

The dataset contains awkward records on purpose. How the app handles each one (all implemented):

| Case                                             | Behaviour                                                                                                                                                                         | Why / trade-off                                                                                                                                                                   |
| ------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Very long title** (`ntc_0004`, 119 characters) | The list clamps the title to **2 lines with an ellipsis**, so rows stay uniform. The detail screen shows the full title, wrapped.                                                 | Nothing is hidden for good; the list trades completeness for scannability. The summary line is clamped to 2 lines the same way.                                                   |
| **Empty body** (`ntc_0008`)                      | The list omits the summary line. Detail shows a quiet "No further details provided." (this record still has an image).                                                            | A blank detail screen looks broken; an explicit line says it is intentional.                                                                                                      |
| **Already expired** (15 notices today)           | Still shown, with a muted card and a compact clock "Expired" label, and **always sorted after every active notice** (expired emergency notices too). Detail shows the same label. | Hiding them would silently drop about a third of the data. Showing them last keeps history without crowding out live notices. Hiding is a one-line change in the mock API's sort. |
| **Image URL that will not load** (`ntc_0016`)    | The detail image box keeps its place and shows "Image unavailable". No retry loop, no layout jump, no crash. While an image loads, the box shimmers.                              | The image is supplementary. Failing quietly (and reserving the space) beats an error state for something optional.                                                                |
| **Published date in the future** (`ntc_0020`)    | Treated as not yet published: **excluded everywhere** (list, counts, mark-all, and opening it by id returns "This notice isn't available"). 44 of 45 notices are visible.         | Showing a notice before its publish date is confusing. Uses the device clock, so the visible count changes with the date; the mock API takes the clock as an injectable value.    |
| **No image** (18 notices, e.g. `ntc_0004`)       | The image block is omitted entirely, with no placeholder.                                                                                                                         | A missing image is normal, not an error. (This sixth case is existing behaviour, not a new rule.)                                                                                 |

**Known limitation (not a decided rule).** Whether a notice is expired is worked out **when a page is fetched**, not continuously. A notice that expires while a list is open, or while the saved offline copy sits on the device, keeps its old state until the next refresh. See the open question in section 4.

### Part 2: other design decisions and trade-offs

**Architecture.** Three layers kept apart: data (a mock `NoticesApi` behind an interface, storage, mock auth), state (TanStack Query v5 for server data; one Zustand store per concern for the rest) and UI (screens and presentational components). Feature folders (`notices`, `auth`, `stats`) with thin Expo Router files in `app/`. Only the mock API module imports `notices.json`, and UI code may not import `api/` folders; ESLint enforces both. Swapping in a real client means implementing `NoticesApi` and changing one line.

**The mock API.** It maps snake_case to a camelCase model, excludes future-dated notices, and pages by an **opaque keyset cursor** (not page numbers) that pins the feed's clock, so pages stay consistent even if a notice expires mid-scroll. Page size is 10. "Now", the random source and the delay are injected, which is what makes it testable.

**Ordering.** Active notices first, then expired; each group newest-first; ties broken by `id` so paging is stable (two notices share a timestamp). This is a small, deliberate refinement of "newest first". **Read state does not affect order today**: a notice you open keeps its place.

**Read state and unread counts.** Read state is saved on the device per user (AsyncStorage), so it survives a restart and is isolated between logins. The unread badge next to the "Notices" title follows the selected filter and is computed from a full list of notice ids (not only the loaded pages), so it is right before you scroll and "Mark all as read" covers pages you have not loaded. Mark-all lives in the "More actions" sheet, acts on the current category, and shows an Undo toast.

**Offline and stale data.** The last loaded feed for each filter is persisted (7 days). On launch it renders immediately while a refetch runs. If a request fails while data exists, the list stays and a banner says "Showing saved notices · Updated 2 min ago. May be out of date." with Retry; it clears on the next success. A failed load-more shows only an inline footer error. With no data and a failure, the user sees a full-screen error with Retry. Offline is inferred from request failure; NetInfo is not used.

**Auth and privacy (mock).** Phone number plus the fixed code `123456`, clearly labelled mock. The session keeps only a `userId` (a salted SHA-256 of the phone) and the last four digits, in the device's secure storage. The full number is never logged, stored or used as a key. **Limitation:** a salted hash of a 10-digit number is brute-forceable, so it is acceptable only as an on-device key; a real backend would issue opaque ids.

**Errors and observability.** No crash-reporting service: an app-wide error boundary with a friendly fallback, plus a levelled logger that redacts phone numbers and codes. The Settings page shows session metrics (requests, failure rate, average latency, last successful sync) held in memory. A hidden test-error trigger (long-press the version label) proves the boundary.

**UI as built.**

- One typeface: the platform **system font** (SF Pro on iOS, Roboto on Android), so it feels native, needs no font loading and follows the OS text-size setting.
- The header has the "Notices" title with the unread badge, a three-dot menu (the sheet) and a gear (Settings). The Settings page is the former stats screen; **Log out is its last element** so it is hard to hit by accident.
- Card tint follows **state**: unread is a light teal-green with a dot and bold title, read is plain white, emergency stays red whether read or unread, and expired is muted and wins over everything else. Every notice shows a category pill (icon plus label) and every high-priority notice a "High priority" badge, so meaning is never carried by colour alone.
- All colours come from one token file, and an ESLint rule bans colour literals elsewhere. Motion uses Reanimated and is switched off by the OS "Reduce Motion" setting. Row dates are relative up to 7 days ("2 h ago"), then absolute.
- **Accessibility:** 44 pt touch targets, labels on icon-only buttons, text pairs checked at 4.5:1 or better, layout checked at very large text sizes, and toast actions made reachable for screen readers on Android (see [`docs/HLD.md`](docs/HLD.md) §12).
- **Light only.** There is no dark mode. The palette is fixed and light, and `app.json` pins the app to light, so the UI stays light even when the phone is in dark mode.

**Engineering guardrails.** TypeScript strict mode, ESLint with no warnings allowed, Prettier and Husky git hooks. The rules a contributor must follow are listed under [Conventions](#conventions).

**Deviations from the original PRD.** Sentry was left out; stats metrics are minimal (no p95, cache-hit ratio or history) and not persisted; FlashList replaces `FlatList`; and the "MOCK: use code 123456" hint is always visible so reviewers can sign in.

## 3. What to add before shipping to real users

**Testing: what exists.** 189 Jest + React Native Testing Library tests in 28 suites: the mock API (paging, ordering, filtering, cursor, failure injection, the future/expired rules), read-state storage and per-user isolation, the stale-banner rule, unread counts and mark-all/Undo, login and phone handling, the metrics store, the date helpers, and component tests for the main list, detail and sheet states.

**Testing: missing or limited today.**

- **No end-to-end tests.** No automated flow (login → read → relaunch → still read; offline; mark all) on a real device or simulator. Maestro or Detox on a device farm would add this.
- **Gestures and animation are mocked.** Jest replaces Reanimated and the bottom sheet, so swipe-to-close, the toast animation, Reduce Motion and the entrance animations have no automated coverage.
- **No visual regression tests**, at default or at the largest text size.
- **Accessibility was checked by hand:** the Android accessibility tree on one emulator, plus a few TalkBack checks. There is no VoiceOver testing, no automated accessibility checks in CI and no real-device screen-reader audit.
- **Only one iOS simulator and one Android emulator were used**, and iOS taps were never driven (only launch and render). No low-end device, older OS versions or small/large screen matrix.
- **No performance testing:** scroll smoothness, startup time and memory on a low-end Android phone.
- **No network conditioning tests,** such as slow, flaky or captive-portal networks. Failure injection simulates errors but not real connectivity.
- **No contract tests,** because there is no real API yet. The mock API is the contract, and it would need tests against the server.
- **No security testing** (for example OWASP MASVS) and no dependency audit in CI.
- **No coverage thresholds** and no CI. The hooks run on a developer's machine only, so a contributor who skips them skips every check.

**Crash reporting.** None today. Add Sentry (or similar) with source-map upload and release health, with native crash capture (needs a dev or production build, not Expo Go), and scrub personal data (phone numbers, ids) before anything leaves the device.

**Releases.** There is no release pipeline: no `eas.json`, no signing, and the bundle ids (`ca.melyn.notices`) are placeholders. Add EAS Build and EAS Update (or Fastlane), CI on every pull request (typecheck, lint, tests, audit), preview builds so reviewers do not need Expo Go, TestFlight and Play internal testing, staged rollouts and a rollback plan.

**Monitoring.** Today only the in-memory Settings stats. Add crash-free sessions, API error rate and latency, startup time and alerting on thresholds, with dashboards per release.

**Other production work.**

- **Real backend and auth:** server-issued OTP over SMS with rate limiting, opaque server-issued user ids, token refresh, and server-side read state.
- **Remove the mock-only affordances:** hide the always-visible code hint, and make sure the failure-injection switch cannot ship enabled.
- **Privacy and data ownership:** agree with the community how data is collected, stored and owned before adding analytics.
- **An accessibility audit** on real devices with VoiceOver and TalkBack, and a decision on whether to support dark mode.
- **Retry and backoff policy** for real network errors (requests currently do not retry automatically, by design, so that failures are visible).

## 4. What I would do differently with more time

> Everything in this section is a **proposal**. None of it is implemented, and none of it is a decided product rule.

**Notification ordering (proposed).** Today the list is newest-first with expired last, and reading a notice does not move it. A more useful ordering for members:

1. **Unread first:** unread notices always on top, emergencies first, then by date.
2. **Read notices move down** after being read once, below the unread ones.
3. **Expired last,** as today.

Trade-offs to design for: rows would jump if they moved the moment you went back from a notice (so apply the new order on refresh, not live); and paging "unread first" needs the server to know each user's read state, so read state would have to move from the device to the backend (which also keeps unread counts in sync across devices).

**More product ideas (proposed; each needs a product decision before it is built).**

- **Read state synced across devices:** keep each user's read state on the backend so unread counts match on every phone. It is also what paging "unread first" correctly would need.
- **Notification preferences per category:** members choose which categories push them (emergency always on), with quiet hours for non-urgent ones.
- **Auto-archive expired notices:** move notices to an Archive view some days after they expire, so the main list stays short instead of showing expired notices at the bottom.
- **Community-language localisation:** translations, including community languages where the community supplies them, with layout checks for other scripts.

**Other improvements that fit this project.**

- Make expiry **derived when displayed** rather than stored when fetched, so a notice that expires while the app is open, or while offline, is shown correctly. (See the known limitation in section 2; this changes a behaviour, so it needs a decision first.)
- Search and a "Clear" action. Both came up while scoping and were left out: search needs a behaviour definition, and "Clear" needs a product definition.
- Persist the stats history and add p95 latency and a cache-hit ratio.
- An offline indicator driven by NetInfo in addition to request failure.
- Haptics on chip selection and "Mark all as read".
- Push notifications for emergency notices.
- Localisation groundwork: extract strings and handle plural rules and date formats (separate from the community-language idea above, which needs community input).
- Dark mode (the app is pinned to light today), if the design is extended to it.
- Image caching and prefetching for the detail screen.

## Conventions

Rules the code follows. Most are enforced by ESLint or the git hooks, so breaking one fails a commit or push.

**Code structure**

- **Keep the layers apart.** UI components never import from an `api/` folder; they use a hook. Only `mockNoticesApi.ts` imports `notices.json`. Both are ESLint rules.
- **Feature folders.** Each feature (`notices`, `auth`, `stats`) keeps its own `api`, `state`, `hooks` and UI. Shared code lives in `src/shared/`. Route files in `app/` stay thin.
- **Map data once.** The API's snake_case is converted to camelCase in the data layer only. Dates stay ISO strings in the model so they survive persistence.
- **Key lists by `id`, never by title.** Titles are not unique (several notices share one).

**State and hooks (the React Compiler is on)**

- **A function that calls a hook must be named `use…`**, and Zustand stores are named `useXStore`. The compiler caches calls that do not look like hooks, which made an early build crash on launch. A lint rule enforces the store naming.
- **Outside React, use `useXStore.getState()` / `.setState()`**, not the hook.
- **Persisted storage keys are versioned** (`melyn.read.v1`, and so on). When the persisted shape changes, bump the version or `QUERY_CACHE_BUSTER` so old data is discarded.

**Runtime safety**

- **No `Intl.*` at module top level.** Hermes lacks some constructors, and an eager one crashed the app on import. Build formatters lazily inside a function, with a plain fallback.
- **No personal data in logs, storage keys or query keys.** The full phone number lives only in the login hook's memory; the logger redacts `phone`, `otp`, `code` and `e164`.
- **Side effects are injected.** The mock API takes "now", the random source and the delay as parameters, so tests are deterministic.

**UI and accessibility**

- **Colours come from `src/shared/theme/tokens.ts` only.** An ESLint rule bans hex and `rgb()` literals everywhere else. Use tokens for spacing, radii and motion too.
- **Meaning is never colour alone.** Priority, read/unread, category and expired always have a label, icon, dot or weight as well.
- **44 pt touch targets, a label on every icon-only button, text pairs at 4.5:1 or better,** and layouts that hold at the largest text size (no fixed heights on text).
- **Animations respect "Reduce Motion".** Motion is switched off or instant when the OS setting is on.
- **Use the system font** (no `fontFamily` is set); weights come from the `font-*` classes.

**Workflow**

- **Git hooks are mandatory.** Pre-commit runs ESLint (`--max-warnings=0`), Prettier and related tests on staged files, then a typecheck. Pre-push runs the full `npm run check`. Never bypass them with `--no-verify`.
- **Small pull requests with conventional commit messages** (`feat(...)`, `fix(...)`, `docs: ...`), squash-merged, so `main` reads one change per commit.

## Design document

The app was planned from a written brief and a **high-level design (HLD)**: [`docs/HLD.md`](docs/HLD.md). It records the architecture, the decisions and their reasons, and the screen states. **It is a high-level design only: it is not a complete HLD roadmap and not a complete design specification.** It can lag the code in places; where they differ, the code and this README are the source of truth.

## Repository notes

- `docs/screenshots/` holds the images above.
- `docs/change-requests/` holds the product change requests (CR-001 to CR-003) that shaped the UI after the first build.
- `.claude/` contains the design-review skill files used while building the UI. They are not needed to run or test the app.
