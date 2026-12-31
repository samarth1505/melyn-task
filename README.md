# Melyn Community Notices

React Native + TypeScript (Expo SDK 58) app for community notices: login, a filterable notices list, notice detail and a Stats screen. There is no backend. An in-app mock API serves `src/data/notices.json` with paging, a 400–900 ms delay and injected failures.

> **Draft (Phase A).** Login and detail (T3) are merged. Lines marked `TODO(T2)` depend on the notices-list work and are finalised after T2 merges.

## How to run

**Main path (Expo Go on a simulator/emulator)**

```bash
npm install        # also installs the git hooks (Husky)
npx expo start     # then press `i` (iOS simulator) or `a` (Android emulator)
```

Requires Expo Go for **SDK 58** on the simulator/emulator.

**(B) Fallback: the store Expo Go has moved past SDK 58.** The store version only runs the latest SDK (SDK 59 is expected in early January 2027) and will say "Project is incompatible with this version of Expo Go". Either:

- Install the SDK 58 Expo Go from <https://expo.dev/go> on the simulator/emulator, then run `npx expo start` as above. If the Android emulator reverts to an older Expo Go after a cold boot, reinstall it with `adb install -r <path to Expo-Go-58 apk>`.
- Or use a dev build, which needs no Expo Go: `npm run ios:native` / `npm run android:native`. Native folders are generated locally and gitignored.

**Android emulator networking.** If the emulator can't reach Metro over `10.0.2.2`, run `adb reverse tcp:8082 tcp:8082` and open `exp://127.0.0.1:8082` (use your Metro port). iOS simulators reach Metro on `127.0.0.1` directly.

**Mock login.** Enter any valid 10-digit NANP (US/Canadian) phone number — the `+1` is fixed — then tap **Send code**. The OTP is always **`123456`** (shown on screen as "MOCK: use code 123456"), with a 30 s resend cooldown, a **Change number** action, and inline retry on a wrong code. Different numbers are different users with separate read state. The full phone number lives only in the login screen's memory — it is never logged, persisted, or used as a key; the session stores only `userId` and the last 4 digits.

**Failure injection.** About 1 in 5 `listNotices` / `getNotice` requests fail so the error, retry and offline states can be seen. `listNoticeRefs` (used for unread counts and mark-all-read) never fails.

- Start-up default: `EXPO_PUBLIC_MOCK_FAILURES_ENABLED=true|false` (see `.env.example`; default `true`).
- At runtime: **Stats → Simulate failures**.

**Other commands.** `npm run check` (typecheck + lint + tests).

## Decisions and trade-offs

**Stack.** Expo Router (`Stack.Protected` auth gate), TanStack Query v5 with a persisted AsyncStorage cache, Zustand (one store per concern), FlashList v2, NativeWind, expo-image, sonner-native, expo-secure-store for the session. Feature folders with layers inside (`api` / `state` / UI), thin route files in `app/`. The mock API sits behind a `NoticesApi` interface, so a real client can replace it. Pagination uses an opaque keyset cursor, so it stays stable across ties.

**The six data edge cases** (detail = T3, merged; list behaviour = T2, `TODO(T2)`)

| Case                         | Behaviour                                                                                                                                                                             |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Very long title (`ntc_0004`) | Detail shows it in full. List truncates to 2 lines. `TODO(T2)`                                                                                                                        |
| Empty body (`ntc_0008`)      | Detail shows "No further details provided." (this record still has an image). List omits the preview line. `TODO(T2)`                                                                 |
| Expired notices (15)         | Still shown, tagged "Expired", muted, **sorted after all active notices** (emergency too). Hiding them would drop a third of the data; it would be a one-line change in the mock API. |
| No image (`ntc_0004` + 17)   | The image block is omitted entirely.                                                                                                                                                  |
| Broken image (`ntc_0016`)    | A reserved 2:1 box shows "Image unavailable"; no crash, no retry loop, no layout jump.                                                                                                |
| Future-dated (`ntc_0020`)    | Treated as not yet published and **excluded** everywhere (list, unread counts, by-id is "not found"). 44 of 45 notices are visible. Uses the device clock.                            |

**Stale / offline behaviour.** Each category feed is persisted, so launch renders saved notices immediately while a refetch runs. If a request fails and there is saved data, the list stays and a banner says "Showing saved notices. Last updated …". It clears on the next success. A load-more failure alone shows an inline footer error, not the banner. With no data and a failure, the user gets a full-screen error with Retry. NetInfo is not used; offline is detected from request failure. `TODO(T2)`: confirm against the merged list.

**Deviations from the PRD**

- **Sentry removed** (owner decision). The leveled logger plus an error boundary replace it. The Stats screen's hidden **Trigger test error** (long-press the version label) proves the boundary.
- **Stats metrics are minimal and in memory**: request count, failure rate, average latency, last successful sync. No p95, cache hit ratio or persisted history.
- **`listNoticeRefs` never fails**, so badges and mark-all-read stay deterministic. This is a mock simplification.
- **FlashList v2** instead of `FlatList`, for the same virtualisation intent with recycling.
- **Cursor pagination** instead of page numbers.
- **The "MOCK: use code 123456" hint is always visible** on the login screen, so reviewers with no SMS can sign in. In a real build it would be gated behind `__DEV__` (see "With more time").
- **"Last successful sync" shows an absolute date on device**, not "2 min ago". Expo Go 58's Hermes ships no `Intl.RelativeTimeFormat`, so `formatRelativeTime` falls back to an absolute date (`formatDate`, which uses `Intl.DateTimeFormat` and works). A shared fix (hand-rolled relative strings, no dependency) is tracked for after T2/T4 merge.

**React Compiler store-naming rule.** The React Compiler is on. It caches any call it believes is pure, so a Zustand store called through a non-`use` name was cached and broke hooks at launch. Rule: functions that call hooks are named `use…`, and stores are `useXStore`. Outside React use `useXStore.getState()`. An ESLint `no-restricted-syntax` guard enforces this.

**Git hooks.** Husky + lint-staged. pre-commit runs ESLint (`--max-warnings=0`), Prettier and the related Jest tests on staged files, then `tsc --noEmit`. pre-push runs the full `npm run check`. `--no-verify` is not used.

**Hashed user id limitation.** The user id is a salted SHA-256 of the phone number, so read state survives logout/login without storing the phone. A 10-digit phone number is brute-forceable, so this is only acceptable as an on-device key. A real backend would issue opaque ids. The session stores the id and the last 4 digits only, and logs are redacted.

## Before shipping

- **Tests:** component and integration coverage for the screens, plus end-to-end flows (e.g. Maestro). Only data/state layers and a few component tests exist now.
- **Crash reporting:** Sentry with source-map upload and release health. It was dropped from scope, and native crash reporting needs a dev build, not Expo Go.
- **Delivery:** EAS Build and EAS Update, plus CI (typecheck, lint, tests) on pull requests.
- **EAS preview APK / store builds** so reviewers don't need Expo Go. This is a deliberate non-goal for now (it also removes the SDK-version problem above).
- **Monitoring and alerts** on crash-free sessions and API failure rate.
- **Real auth:** server-issued OTP over SMS, rate limiting, opaque user ids, token refresh.
- **Accessibility audit** with VoiceOver and TalkBack on real devices.

## With more time

- Persist metrics history and add p95 latency and cache-hit ratio.
- Per-category "mark all read" synced across devices.
- Push notifications for emergency notices.
- Localisation, and an offline indicator driven by NetInfo as well as request failures.
- Dark mode.
- Gate the "MOCK: use code 123456" hint behind `__DEV__` and ship an EAS preview build for reviewers.

## What to test first

1. Mock API paging and filtering (cursor, ties, the future-dated and expired rules).
2. Read-state persistence and per-user isolation.
3. Stale-banner logic (`hasData && lastFailureAt > lastSuccessAt`). `TODO(T2)`
4. Mark-all-read scope (covers unloaded pages) and Undo. `TODO(T2)`
5. OTP validation and phone normalisation.
6. Metrics aggregation from `apiEvents` and the error boundary.

Existing coverage includes metrics aggregation (`src/features/stats/__tests__`), auth (`src/features/auth/api/__tests__`), detail states (`src/features/notices/detail/__tests__`), and the data/state layers. `TODO(T2)`: add the list/stale/mark-all test files once T2 merges.
