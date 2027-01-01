# High-Level Design: Melyn Community Notices

Status: v1.3, implemented. T1–T4, FIX and T5 (CR-001) are merged to `main`; this document reflects the shipped app.
Inputs: [`PRD.md`](../PRD.md) (Draft v1), take-home brief (`TASK.pdf`), `notices.json` (45 notices)
Companion: [`ROADMAP.md`](./ROADMAP.md) (4 tasks: 1 foundation + 3 parallel, then FIX and T5) · Visual system: [`DESIGN.md`](../DESIGN.md), change request [`CR-001`](./change-requests/CR-001-visual-polish.md)

---

## 1. Overview

A small React Native + TypeScript app (Expo) with four screens: **Login**, **Notices list**, **Notice detail**, **Stats**. There is no backend; an in-app mock API serves `notices.json` with paging, artificial latency and injected failures.

We optimise for the three things the PRD calls out:

1. **Correctness against the brief.** Every list/detail state, offline behaviour, and edge case is covered explicitly.
2. **Clear structure.** Data, state and UI are separate layers, and features are isolated so the extras can be deleted without touching the core.
3. **Explainable scope.** Few, mainstream libraries, each doing one obvious job.

**Non-goals** (from PRD §2, plus our decisions): real backend/auth/SMS, push, admin tooling, multi-community, localisation, tablets, dark-mode polish, **Sentry** (removed from scope, see §3), and **EAS preview APK / store builds for reviewers (future work)**.

### 1.1 Data facts (checked against `notices.json`, clock = 2026-12-31T00:00Z)

| Fact | Value |
|---|---|
| Total / visible (future excluded) | 45 / **44** |
| Visible per category | general 14 · service 12 · event 11 · emergency 7 |
| Expired (visible) | 15 (general 8, service 3, event 3, emergency 1; 2 are high priority) |
| No image (`image_url: null`) | 18 |
| Edge-case records | long title `ntc_0004` (119 chars) · empty body `ntc_0008` · broken image `ntc_0016` (`example.invalid`) · future `ntc_0020` (2027-03-03) |
| `published_at` tie | `ntc_0004` and `ntc_0019` at 2026-12-27T06:00Z |
| Clock-sensitive record | an active notice expires 2026-12-31T01:00Z, so counts drift during the day. Tests use a fixed injected `now`. |

---

## 2. Decision log

All decisions were confirmed with the product/engineering owner before drafting.

| Area | Decision | Why | Rejected |
|---|---|---|---|
| Platform | **Expo (latest stable SDK), Expo Go-compatible** | The reviewer runs `npx expo start` with no native build. With Sentry out of scope, nothing needs native code. | Expo dev build; bare RN CLI |
| Navigation | **Expo Router**, auth gate via `Stack.Protected` | Current Expo default; file routes, typed routes, deep links. | React Navigation static API |
| Server state | **TanStack Query v5** (`useInfiniteQuery`) + `PersistQueryClientProvider` | Paging, refresh, error states and an offline persisted cache in one standard tool. | RTK Query; hand-rolled reducer |
| Client state | **Zustand** (one store per concern, `persist` where needed) | Tiny API; selector subscriptions keep row re-renders local. | Context + useReducer; Jotai |
| Storage | **AsyncStorage** (read state, query cache, dev settings); **expo-secure-store** (session) | De-facto standard with first-class Zustand/TanStack adapters; the data is tiny. | expo-sqlite kv-store; MMKV (not Expo Go) |
| List | **FlashList v2** | Recycling list with no size estimates on the New Architecture; Expo Go supported. Meets the PRD's virtualisation intent ("FlatList"). | FlatList |
| Styling | **NativeWind** (Tailwind) + typed tokens in `tailwind.config` | Fast, consistent utility styling; tokens give one source of truth for colours and spacing. | StyleSheet + tokens; Tamagui |
| Images | **expo-image** | Built-in caching, `onLoad`/`onError`, placeholder, `contentFit`. | RN `<Image>` |
| Toasts | **sonner-native** | Action buttons (Undo, Retry), accessible, Expo Go compatible. `<Toaster positionerStyle>` gives the 0 pt positioner height so Android exposes the action to TalkBack (CR-FIX-1). Toasts **fade** in/out instead of sliding, so their accessibility bounds match where they're drawn (F-8). | Custom toast |
| Typeface | **Platform system font** (SF Pro on iOS, Roboto on Android); no `fontFamily` is set, weights only (400/500/600/700) | Native feel, nothing to load, follows OS text size, real semibold. Replaced Atkinson Hyperlegible (CR-001 §9) on the owner's request. | Atkinson Hyperlegible; Roboto on both platforms |
| Bottom sheet (CR-002) | **`@gorhom/bottom-sheet`** 5.2 (peers: Reanimated 4, gesture-handler 3; `BottomSheetModalProvider` in `app/_layout.tsx`; Jest uses a small stand-in, `jest.bottom-sheet-mock.tsx`) | The three-dot "More actions" sheet needs swipe-down, tap-outside and safe-area handling on both platforms; the library is built on the Reanimated and gesture-handler already installed. It has no hardware-back handling, so the sheet registers `BackHandler` itself while open. | `@expo/ui` bottom sheet (SwiftUI/Compose, no Expo Go parity guarantee); a hand-rolled `Modal` |
| Icons (CR-001, CR-003) | **`@expo/vector-icons`** (Ionicons, outline), decorative; category icons `calendar-outline`, `build-outline`, `warning-outline`, `archive-outline`, expired `time-outline`, priority `alert-circle-outline` (the PM's Lucide set, mapped to the closest Ionicons) | Ships with Expo; one family, no extra native code. | expo-symbols (iOS-only); custom SVGs |
| Motion (CR-001) | **Reanimated 4**: press 0.98/120 ms, first-screenful entrance, read transition 200 ms, chip 180 ms, skeleton pulse (also the shimmer over a loading detail image); ease-out only; off or instant under Reduce Motion (`useReducedMotion`) | Confirms actions without decorating; already installed. | Layout-animation defaults; haptics (deferred: README "With more time") |
| Design tokens (CR-001) | **`src/shared/theme/tokens.ts`** is the single token file (colour, type, spacing, radius, shadow, motion) feeding `tailwind.config.ts`; `DESIGN.md` is the visual source of truth; an ESLint rule bans colour literals elsewhere. The palette is the PM's CR-003 set (teal `#087C75`, page `#F7F8F6`, category tints). See [CR-001](./change-requests/CR-001-visual-polish.md) and [CR-003](./change-requests/CR-003-notices-screen-redesign.md). | One place to change for real brand colours. | Per-screen colours |
| Folder layout | **Feature folders with layers inside**; thin route files | Extras are isolated features; each parallel task owns a folder. | Top-level layer folders |
| Pagination | **Opaque keyset cursor** | Stable under ties and data changes; closer to a real API. | Page numbers |
| Offline cache | **Per filter** (one persisted query per category) | Switching filters offline still shows saved data for any filter loaded before. | Single cache; "All"-only + local filter |
| Failure injection | **List + detail endpoints only**, ~1 in 5, injectable RNG | Exercises every error state; badges and mark-all stay reliable. | All endpoints; list only |
| Stats metrics | **Minimal**: request count, failure rate, avg latency, last successful sync. In-memory, session-local. | Enough to show observability without scope creep. | PRD's full proposed set; persisted history |
| Crash reporting | **Sentry dropped**. Leveled logger + error boundary instead. | Owner decision. README lists Sentry under "before shipping". | Sentry no-op-ready |
| Phone format | **Canadian/NANP 10-digit**, fixed `+1`, masked input, regex | Melyn serves First Nations communities in Canada; no extra dependency. | libphonenumber-js E.164; any 7–15 digits |
| User id | **SHA-256 (expo-crypto) of `salt + E.164 phone`** | Deterministic, so read state survives logout/login, and the phone is never used as a key. | Random UUID mapped per phone |
| OTP | Fixed **`123456`**, 6 digits, **30 s** resend cooldown, ~600 ms mock delay | Clearly labelled mock in one module. | — |
| Package manager | **npm** | Zero friction for the reviewer. | pnpm; Yarn berry |
| Lint / format / types | **ESLint** (`eslint-config-expo` flat) + **Prettier** (+ `prettier-plugin-tailwindcss`); TS `strict` + `noUncheckedIndexedAccess` | Mainstream, with an RN hooks ruleset. | Biome |
| Tests | **jest-expo + React Native Testing Library** on data/state layers, plus a few list-state component tests | Highest-value correctness checks with low setup. | E2E (Maestro); no tests |
| Quality gates | `npm run check` = typecheck + lint + test, enforced by **Husky + lint-staged** git hooks. **pre-commit**: ESLint (`--max-warnings=0`) + Prettier + related Jest tests on staged files, then a whole-project typecheck. **pre-push**: full `npm run check`. Never use `--no-verify`. | Added 2026-12-31 (owner decision) so no task can commit red code. | GitHub Actions (still out of scope) |
| Git | **`main` is the integration branch.** T1 landed on `main`. T3 was merged directly (user-authorised). T2, T4, FIX and T5 each opened a GitHub PR from a branch off `origin/main`; the lead reviewed it, then it was squash-merged (one commit per PR). | — | Stacked PRs; a throwaway `samarth1505/dweq0` branch (dropped) |
| Run paths | **Expo Go (SDK 58)** · fallback **Expo Go 58 from [expo.dev/go](https://expo.dev/go)** for simulators/emulators whose store Expo Go has moved on · dev build via **`npm run ios:native` / `npm run android:native`** (`expo run:*`, native folders generated locally and gitignored) | Keeps the reviewer on Expo Go while surviving the store SDK bump (R-1); the dev build needs no Expo Go at all | EAS preview/store build (future, §1 non-goal) |

Library versions: "latest stable at scaffold time", installed with `npx expo install` so they match the SDK and are pinned in `package.json` by T1.

---

## 3. Deviations from the PRD (to be restated in README)

| PRD | This design | Reason |
|---|---|---|
| F7 Sentry integration, test error in Sentry (AC 10) | **Removed.** The "Trigger test error" action on Stats remains and proves the **error boundary** fallback. | Owner decision. Listed in README "before shipping". |
| F7 proposed metric set | Minimal set (4 metrics) | Owner decision |
| F3 "fails ~1 in 5 requests" | Applies to `listNotices` and `getNotice`. **`listNoticeRefs` never fails.** | Keeps badges and mark-all deterministic. Documented as a mock simplification. |
| §6 "`FlatList` virtualization" | FlashList v2 | Same intent, current best practice |
| F3 "`nextPage \| cursor`" | Cursor chosen | See §6.3 |

Everything else in PRD F1–F9 and §6 is implemented as written.

---

## 4. Architecture

```mermaid
flowchart TB
  subgraph UI["UI layer (screens + presentational components)"]
    Login[LoginScreen]
    List[NoticesListScreen]
    Detail[NoticeDetailScreen]
    Stats[StatsScreen]
  end

  subgraph State["State layer (hooks + stores)"]
    Q["TanStack Query<br/>notices feeds · notice by id · refs"]
    RS[useReadStore]
    SS[useSessionStore]
    DS[useDevSettingsStore]
    MS[metricsStore]
  end

  subgraph Data["Data layer"]
    API["NoticesApi interface<br/>(mockNoticesApi + instrumentation)"]
    AUTH[mockAuth]
    ST["storage adapters<br/>AsyncStorage · SecureStore"]
    EV[apiEvents emitter]
    LOG[logger]
    JSON[(notices.json)]
  end

  List --> Q & RS
  Detail --> Q & RS
  Login --> AUTH & SS
  Stats --> MS & DS
  Q --> API
  API --> JSON
  API -- reads flag --> DS
  API --> EV
  EV --> LOG & MS
  RS & DS --> ST
  SS --> ST
  Q -. persister .-> ST
```

**Layer rules** (the first two are enforced with ESLint `no-restricted-imports`):

1. Only `features/notices/api/mockNoticesApi.ts` imports `src/data/notices.json`.
2. UI components never import from any `api/` folder. They use hooks from `state/` or the feature's `hooks/`.
3. Snake_case exists only in the DTO type and the mapper. Everything above the data layer is camelCase.
4. Extras (`auth`, `stats`) depend on shared contracts only. Core notices code never imports from them. The only exception is `useSessionStore`, which the core reads to get `userId`.

**Swappability:** replacing the mock with a real backend means writing `createHttpNoticesApi(): NoticesApi` and changing one line in `features/notices/api/index.ts`.

---

## 5. Folder structure and ownership

`[T1]` = created and frozen by the foundation task. `[T2]`/`[T3]`/`[T4]` = owned by that parallel task (T1 may create a placeholder there).

```
app/                                   # Expo Router, thin files only                  [T1]
  _layout.tsx                          # providers, hydration gate, Stack.Protected, ErrorBoundary export
  login.tsx                            # → features/auth/screens/LoginScreen
  index.tsx                            # → features/notices/list/NoticesListScreen
  notice/[id].tsx                      # → features/notices/detail/NoticeDetailScreen
  stats.tsx                            # → features/stats/screens/StatsScreen
src/
  data/notices.json                                                                      [T1]
  shared/                                                                                [T1]
    config/      env.ts, devSettingsStore.ts
    storage/     asyncStorage.ts, secureStorage.ts, keys.ts
    logger/      logger.ts, redact.ts
    events/      emitter.ts, apiEvents.ts
    errors/      errors.ts                       # ApiError, NetworkError, NotFoundError, InvalidCursorError
    query/       queryClient.ts, persister.ts
    theme/       tokens.ts                       # consumed by tailwind.config.js
    utils/       formatDate.ts, sleep.ts
    ui/          Screen, AppText, Button, Tag, ErrorState, EmptyState, Spinner, Skeleton,
                 toast.ts (sonner wrapper), HeaderActions
    ui/ErrorFallback.tsx                                                                 [T4]
  features/
    notices/
      model/     types.ts, categories.ts                                                 [T1]
      api/       NoticesApi.ts, dto.ts, mapper.ts, cursor.ts, mockNoticesApi.ts,
                 instrument.ts, index.ts, __tests__/                                     [T1]
      state/     queryKeys.ts, readStore.ts, useNoticeRefs.ts, findCachedNotice.ts       [T1]
      list/      NoticesListScreen.tsx, components/, hooks/, __tests__/                  [T2]
      detail/    NoticeDetailScreen.tsx, components/, hooks/, __tests__/                 [T3]
    auth/
      state/     sessionStore.ts                                                         [T1]
      api/       mockAuth.ts, phone.ts, userId.ts, __tests__/                            [T3]
      screens/   LoginScreen.tsx, components/                                            [T3]
    stats/       state/metricsStore.ts, startMetricsCollection.ts,
                 screens/StatsScreen.tsx, __tests__/                                     [T4]
README.md                                                                                [T4]
```

Path alias: `@/*` → `src/*` (tsconfig `paths`, supported natively by Expo).

---

## 6. Data layer

### 6.1 Domain model (`features/notices/model/types.ts`)

```ts
type Category = 'emergency' | 'event' | 'service' | 'general';
type CategoryFilter = 'all' | Category;
type Priority = 'high' | 'normal';

interface Notice {
  id: string;
  title: string;
  body: string;              // may be ''
  category: Category;
  priority: Priority;
  department: string;
  publishedAt: string;       // ISO-8601 string, not Date, so it survives JSON persistence
  expiresAt: string | null;  // null = never expires
  imageUrl: string | null;
  isExpired: boolean;        // computed by the API against the request's `asOf`
}

interface NoticePage { items: Notice[]; nextCursor: string | null; total: number }
interface NoticeRef  { id: string; category: Category }
```

Dates stay ISO strings in the model. TanStack's persister serialises to JSON, so `Date` objects would come back as strings after a restart. Formatting happens in UI via `shared/utils/formatDate.ts` (`Intl.DateTimeFormat`).

### 6.2 API contract (`features/notices/api/NoticesApi.ts`)

```ts
interface NoticesApi {
  listNotices(p: { category: CategoryFilter; cursor: string | null }): Promise<NoticePage>;
  getNotice(id: string): Promise<Notice>;          // NotFoundError if missing or future-dated
  listNoticeRefs(): Promise<NoticeRef[]>;          // all visible notices; powers badges + mark-all
}

createMockNoticesApi(deps: {
  data: NoticeDto[];
  now: () => Date;                    // device clock in app, fixed date in tests
  random: () => number;               // Math.random in app, seeded stub in tests
  sleep: (ms: number) => Promise<void>;
  delayMs: [min: number, max: number];// [400, 900]
  failureRate: number;                // 0.2
  failuresEnabled: () => boolean;     // reads useDevSettingsStore at call time
  pageSize: number;                   // 10
}): NoticesApi
```

Typed errors (`shared/errors`) extend `ApiError` with a `kind` discriminator: `NetworkError` (injected failures), `NotFoundError`, `InvalidCursorError`. UI branches on `kind`, never on message text.

### 6.3 Mock API algorithm

For `listNotices({ category, cursor })`:

1. `await sleep(random in delayMs)`.
2. If `failuresEnabled() && random() < failureRate`, throw `NetworkError` (only for `listNotices`/`getNotice`).
3. `asOf` = cursor's `asOf` if a cursor is given, else `now()`. **Every page of one feed uses page 1's clock**, so a notice can't flip from active to expired mid-scroll and appear twice.
4. Visible set = notices with `publishedAt <= asOf` (excludes `ntc_0020`).
5. Map DTO → `Notice`, with `isExpired = expiresAt !== null && expiresAt < asOf`.
6. Sort by `(isExpired ? 1 : 0) asc, publishedAt desc, id asc`. Active notices come first, expired ones at the bottom, and the tie between `ntc_0004`/`ntc_0019` is deterministic.
7. Filter by `category` unless `'all'`. `total` = filtered length.
8. Keyset slice: take the first 10 items whose sort key is strictly after the cursor's `(group, publishedAt, id)`.
9. `nextCursor` = encode of the last item's key + `asOf` if more items remain, else `null`.

**Cursor** (`cursor.ts`): `base64(JSON.stringify({ v: 1, asOf, g, p, id }))`. It is opaque to callers. Decoding failures throw `InvalidCursorError`.

**Hiding expired notices instead** is a one-line change: filter `!isExpired` in step 5. This is noted in README.

`getNotice(id)` applies steps 1–2 and 4–5 with `asOf = now()`. `listNoticeRefs()` applies steps 1 (delay only), 4 and 6.

### 6.4 Instrumentation (`api/instrument.ts`, `shared/events/apiEvents.ts`)

`withInstrumentation(api): NoticesApi` wraps each method and emits

```ts
type ApiEvent = { op: 'listNotices' | 'getNotice' | 'listNoticeRefs';
                  durationMs: number; outcome: 'success' | 'failure';
                  errorKind?: ApiError['kind']; meta?: { category?: string; hasCursor?: boolean } };
```

Subscribers: `logger` (T1) and `metricsStore` (T4). New consumers subscribe, so the API code never changes for them.

`features/notices/api/index.ts` exports the app singleton:
`noticesApi = withInstrumentation(createMockNoticesApi({ now: () => new Date(), random: Math.random, failuresEnabled: () => useDevSettingsStore.getState().failuresEnabled, ... }))`.

### 6.5 Mock auth (`features/auth/api`, labelled MOCK)

- `phone.ts`: strip non-digits, accept an optional leading `1`, validate NANP `^[2-9]\d{2}[2-9]\d{6}$`, and normalise to E.164 `+1XXXXXXXXXX`. The UI masks input as `(555) 555-0123`.
- `mockAuth.ts`: `requestOtp(e164)` resolves after ~600 ms with `{ resendAvailableAt: now + 30s }`. `verifyOtp(e164, code)` resolves to a `Session` if `code === MOCK_OTP ('123456')`, otherwise throws `InvalidOtpError`.
- `userId.ts`: `sha256('melyn-mock-v1:' + e164)` via `expo-crypto` → hex.

### 6.6 Storage (`shared/storage`)

| Key (`keys.ts`) | Backend | Content |
|---|---|---|
| `melyn.session.v1` | SecureStore | `{ userId, phoneLast4, signedInAt }`, **never the full phone** |
| `melyn.read.v1` | AsyncStorage | `{ byUser: { [userId]: { [noticeId]: readAtMs } } }` |
| `melyn.query.v1` | AsyncStorage | dehydrated TanStack cache (notices feeds + refs + notice-by-id) |
| `melyn.dev.v1` | AsyncStorage | `{ failuresEnabled }` |

Logout clears **only** `melyn.session.v1`. Read state and cache stay, keyed per user.

---

## 7. State layer

### 7.1 Query client (`shared/query/queryClient.ts`)

- `networkMode: 'always'`. The mock never touches the network, so queries must not pause as "offline". Offline is signalled by request failure (PRD F4).
- `retry: false` for notices queries. Every failure lands in a visible state with an explicit Retry, and the 1-in-5 failures stay observable.
- `staleTime: 30s` (no refetch when navigating back from detail). `gcTime = persister maxAge = 7 days`, so persisted queries aren't garbage-collected.
- The persister dehydrates only successful queries with keys starting `notices`, `notice` or `notice-refs`. `buster` = app version + schema version.

### 7.2 Query keys (`features/notices/state/queryKeys.ts`)

```ts
noticeKeys = {
  feed:  (userId, category) => ['notices', userId, category],
  byId:  (userId, id)       => ['notice', userId, id],
  refs:  (userId)           => ['notice-refs', userId],
}
```

`userId` in every key keeps cached notices per user (PRD F6) without separate storage files.

### 7.3 Notices feed (T2: `list/hooks/useNoticesFeed.ts`)

- `useInfiniteQuery({ queryKey: feed(userId, category), queryFn: ({pageParam}) => api.listNotices({category, cursor: pageParam}), initialPageParam: null, getNextPageParam: p => p.nextCursor })`.
- Items are flattened from pages and **deduplicated by id** as a defensive guard.
- **Load more**: `fetchNextPage()` when FlashList `onEndReached` fires, and only if `hasNextPage && !isFetchingNextPage && !isFetchNextPageError`. The footer Retry calls `fetchNextPage()` again.
- **Pull to refresh** reloads page 1 and replaces the list, keeping the old list if the refresh fails:
  1. Fetch page 1 directly with `api.listNotices({category, cursor:null})` (not `refetch()`, which would re-request every loaded page).
  2. On success, `setQueryData(key, { pages:[page1], pageParams:[null] })`. This resets paging, updates `dataUpdatedAt` and clears any error.
  3. On failure, the existing list stays and a sonner toast offers "Couldn't refresh" + Retry.
- **Filter change** gets a new query key, so it naturally starts from page 1 (or from that filter's persisted cache).

### 7.4 Stale rule (F4)

Per feed, track `lastFailureAt` (initial/background refetch/refresh failures) and `lastSuccessAt` (any successful request of that feed, including load-more).

```
isStale = hasData && lastFailureAt > lastSuccessAt
```

- Banner text: **"Showing saved notices · Updated {relative time}. May be out of date."** (CR-001 copy; it keeps all three PRD F4 parts) with a Retry button that triggers refresh.
- It clears on the next success for that feed.
- **On launch** the persisted feed renders immediately (no spinner) while a background refetch runs. If that refetch fails, the banner appears.
- A **load-more failure alone does not raise the banner.** It shows the inline footer error, since the loaded pages are fresh.
- With **no data and a failure**, the user sees the full-screen error with Retry (not an empty list).
- NetInfo is not used. The design works on request failure alone, as F4 requires.

### 7.5 Notice by id (T3: `detail/hooks/useNotice.ts`)

`useQuery({ queryKey: byId(userId, id), queryFn: () => api.getNotice(id), initialData: () => findCachedNotice(userId, id), initialDataUpdatedAt: … })`.

`findCachedNotice` (T1) scans all `feed(userId, *)` caches. Opening from the list therefore never shows a spinner or makes a request. A cold deep link fetches by id and can fail, which gives the detail screen real loading and error states.

### 7.6 Client stores (Zustand)

| Store | Persist | Shape / API | Notes |
|---|---|---|---|
| `useSessionStore` (T1) | SecureStore | `session: Session \| null`, `hydrated`, `signIn(session)`, `signOut()` | `useUserId()` selector |
| `useReadStore` (T1) | AsyncStorage | `byUser`, `markRead(userId,id)`, `markManyRead(userId,ids) → newlyMarked[]`, `unmarkMany(userId,ids)` | `useIsRead(id)`: each row subscribes to its own boolean, so marking one notice re-renders one row |
| `useDevSettingsStore` (T1) | AsyncStorage | `failuresEnabled`, `setFailuresEnabled()` | Default from `EXPO_PUBLIC_MOCK_FAILURES_ENABLED` (default `true`) |
| `metricsStore` (T4) | none (session) | `requestCount, failureCount, totalLatencyMs, lastSuccessAt`, derived `failureRate`, `avgLatencyMs` | Fed by `apiEvents` |

**Hydration gate:** `app/_layout.tsx` keeps the splash screen (`expo-splash-screen`) up until the session, read state, dev settings and query cache have rehydrated. This prevents an unread flash or a login flash on launch.

### 7.7 Unread badges and mark all as read (T2, F8)

- `useNoticeRefs()` (T1) = `useQuery(refs(userId), api.listNoticeRefs)`. It never fails, is persisted, and keeps working offline.
- `useUnreadCounts()` (T2) = `refs` minus the user's read map, grouped by category. `all` = total. Shown hidden at 0 and capped at "99+".
- `useMarkAllRead(category)` (T2): ids = refs in the category (future-dated are already excluded; expired are included), then `newlyMarked = markManyRead(userId, ids)`. A toast "Marked N as read" offers **Undo**, which runs `unmarkMany(userId, newlyMarked)`. Undo restores only what this action changed.
- The button is disabled when the category's unread count is 0.
- Rows and badges update immediately because everything reads from `useReadStore`.

---

## 8. Navigation and auth gate

```tsx
// app/_layout.tsx (shape)
<Stack>
  <Stack.Protected guard={isSignedIn}>
    <Stack.Screen name="index"        options={{ title: 'Notices', headerRight: HeaderActions }} />
    <Stack.Screen name="notice/[id]"  options={{ title: '' }} />
    <Stack.Screen name="stats"        options={{ title: 'Stats', presentation: 'modal' }} />
  </Stack.Protected>
  <Stack.Protected guard={!isSignedIn}>
    <Stack.Screen name="login" options={{ headerShown: false }} />
  </Stack.Protected>
</Stack>
```

- Providers (outer to inner): `GestureHandlerRootView` → `SafeAreaProvider` → `PersistQueryClientProvider` → `Stack` + `<Toaster />`.
- `HeaderActions` (T1, shared) shows "Stats" and "Log out" (`useSessionStore.signOut()`). After logout the gate shows Login automatically.
- `app/_layout.tsx` exports Expo Router's `ErrorBoundary`, which renders `ErrorFallback` (T4) with a "Try again" action.
- T1 ships a **placeholder Login** with a "Continue (dev)" button that signs in a fixed dev session, so T2 and T4 can work past the gate before T3 lands. (T3 replaced it with the real MOCK phone + OTP flow.)

---

## 9. Screen states

### 9.1 Notices list (T2)

| State | Trigger | UI |
|---|---|---|
| Initial loading | no data, fetching | 6 skeleton rows |
| Empty: no notices | success, `total === 0`, filter `all` | "No notices yet" |
| Empty: category | success, `total === 0`, filter ≠ `all` | "No {category} notices" + **Show all** |
| Initial error | no data, failed | full-screen `ErrorState` + Retry |
| Load more in progress | `isFetchingNextPage` | footer spinner |
| Load more error | `isFetchNextPageError` | inline footer "Couldn't load more" + Retry; items stay |
| Refresh error | refresh failed | list stays; toast + Retry; stale banner (§7.4) |
| Stale | §7.4 rule | banner above list + Retry |
| End of list | `!hasNextPage`, items > 0 | footer "You're all caught up · {total} notices" |

**Header (CR-003):** fixed, not collapsing. A large "Notices" title with a teal **unread badge** just to its right (unread in the **selected category**, so it changes with the filter and equals the total on "All"; "99+" above 99; hidden at 0; label "11 unread notices"; it is the notice count), then **More actions** (three dots) and **Settings** (gear), 44 pt, labelled. There is no search. The filter chips sit directly below: white pills with a teal border, the selected one filled teal (dark teal while pressed), a quiet unread count inside, horizontally scrollable with end padding and never clipped. Only the rows scroll.

- **More actions sheet** (`MoreActionsSheet`): a white, rounded bottom sheet (centred title, hairline, a full-width button) with one action, **Mark all as read**, which uses `useMarkAllRead(category)` (the selected category, including pages not loaded). It is disabled, with "Nothing unread in {category}", at 0 unread. Running it closes the sheet and the Undo toast shows. It closes by swiping down, tapping outside or the Android back button; it is announced to screen readers, instant under Reduce Motion, and screen-reader focus returns to the three-dot button when it closes.
- **Settings** opens the Stats screen (`/stats`, title "Settings"). Log out is the last element on that page: a separate, full-width button below the Developer section (`signOut` only; read state and cache are kept).

**Row anatomy (CR-003):**
- The card tint follows state: **expired wins** (muted surface, neutral border); **emergency** keeps its red tint; every other **unread** notice gets the light teal-green (service) tint; once **read**, event, service and general are the plain white card with the subtle border.
- Top row, left: the **category pill** (Ionicons outline icon + label: calendar, wrench, warning, archive) and, on **every** high-priority notice in any category, a **"High priority" badge** with an alert icon: neutral (general colours) on every non-emergency notice, red on emergency notices, and in the Expired-label colours on expired notices. Top row, right: the small **unread dot** (accessible label "Unread"; red on emergency notices, grey on expired ones, teal otherwise) and/or the compact **Expired** label (clock icon + text). Read notices have no dot.
- Then the title (2 lines, ellipsis; bold while unread, regular when read), the summary (2 lines, ellipsis) and the **source · date** line (relative up to 7 days, then absolute), which wraps rather than truncating. Chips, pills and labels never truncate.
- Meaning never rests on colour: category icon + label, dot + weight, Expired label and High priority badge carry it (the card edges are only about 1.2:1 against the page).

### 9.2 Notice detail (T3)

| State | UI |
|---|---|
| Loading (cache miss) | skeleton |
| Not found (`NotFoundError`) | "This notice isn't available" + Back |
| Error (`NetworkError`) | `ErrorState` + Retry |
| Loaded | inset image card at the top (2:1, 20 pt gutters, all four corners 14), then the title (full, wraps), department · published date, tags (High priority / Expired / category), body (16/24, readable line length). A solid page-coloured header with a 44 pt Back button |
| Image loading | the same inset 2:1 box with a **slow shimmer** (the shared skeleton pulse) until the image loads or fails; still under Reduce Motion |
| Image failed | same inset box on `surfaceMuted`, icon + "Image unavailable", no retry loop |
| Empty body | muted "No further details provided." |

Marking read: on first successful render with data, `markRead(userId, id)` runs once in an effect. Going back shows the row muted immediately because both screens read the same store.

---

## 10. Edge cases (PRD F5)

| Case | Record | Behaviour | Implemented in |
|---|---|---|---|
| Very long title | `ntc_0004` | List: `numberOfLines={2}` with ellipsis. Detail: full text. | T2 `NoticeRow`, T3 detail header |
| Empty body | `ntc_0008` | List: no preview line. Detail: "No further details provided." | T2, T3 |
| Expired | 15 records | Shown, tagged "Expired", muted, sorted after all active notices (also emergency) | Sort: T1 mock API. Tag/muting: T2, T3 |
| No image | 18 records | Image block omitted entirely | T3 |
| Broken image | `ntc_0016` | Reserved box → "Image unavailable" via expo-image `onError` | T3 |
| Future date | `ntc_0020` | Excluded by mock API (list, refs, by-id = NotFound) | T1 mock API |

---

## 11. Observability (no Sentry)

- **Logger** (`shared/logger`): `debug | info | warn | error` with structured fields.
  - Level: `debug` in `__DEV__`, `warn` in production, silent under Jest.
  - `redact()` masks keys `phone`, `otp`, `code`, `e164`. Callers must never pass them anyway.
  - Logs: every API call (op, category, hasCursor, durationMs, outcome) via `apiEvents`, auth transitions (signed in/out, no phone), store hydration, and caught errors.
- **Stats screen** (T4): request count, failure rate, avg latency, last successful sync (relative time), the **Simulate failures** switch (`useDevSettingsStore`), and a **Trigger test error** button that throws during render to show `ErrorFallback`.
- **Error boundary**: catches render errors app-wide. The fallback has a friendly message and "Try again". No unhandled promise rejections, because every async call is awaited inside TanStack or a try/catch that lands in a UI state.

---

## 12. Accessibility, performance, privacy

**Accessibility**
- Rows have `accessibilityRole="button"` and a label such as "High priority, unread, Emergency: {title}, {date}, expired".
- Filter chips have `accessibilityState={{ selected }}` and a label with the unread count.
- Every touch target is at least 44×44 pt (`min-h-11 min-w-11`), and dynamic type is respected: no fixed heights on text containers.
- Priority and read state are never conveyed by colour alone.
- **Reduce Motion (CR-001):** press scale, entrance, read transition, chip highlight, skeleton pulse, toast enter/exit and the image fade are disabled or instant under the OS setting (`useReducedMotion`).
- **Contrast (CR-001, CR-003):** every text pair in `tokens.ts` is at least 4.5:1 (`text` on every card surface 13.7 to 15.6, `muted` 4.9 to 5.6, white on primary 5.1, `danger` on the emergency tint 5.5 and on the High priority badge 4.8, `expired-text` on the Expired label 4.9). No teal text on the expired surface (4.4). The full table is in `DESIGN.md`.
- **Header, sheet and toast (CR-002):** icon buttons and the sheet action are 44 pt with labels; the badge label reads "N unread notices"; the sheet is announced, closes with the back gesture and returns focus to the three-dot button; the one-row Undo toast keeps its 44 pt action and its ~10 s duration with a screen reader.
- **Toast actions (CR-FIX-1, F-8):** the toast positioner is given real height so Undo/Retry are in the Android accessibility tree, action toasts stay ~10 s while a screen reader is on, and toasts fade (no slide) so TalkBack's focus outline and explore-by-touch line up with the drawn button.

**Performance**
- FlashList v2 with memoised `NoticeRow` (`React.memo`) and a stable `keyExtractor`/`renderItem`.
- Read state is read per row via a selector, so a read change never re-renders the list.
- Feed data is flattened with `useMemo`.

**Privacy**
- The full phone number exists only in Login screen memory during the flow. SecureStore holds `userId` + last 4 digits only.
- No PII in logs.
- Limitation: a salted SHA-256 of a 10-digit phone is brute-forceable, so it only works as an on-device key. A real backend would issue opaque user ids. This goes in README.

---

## 13. Testing strategy (`npm test`, jest-expo + RNTL)

| Owner | Tests |
|---|---|
| T1 | **Mock API**: paging through all 44 with no repeats or gaps; per-category totals (14/12/11/7); active-before-expired ordering; the `ntc_0004`/`ntc_0019` tie order; `ntc_0020` excluded everywhere; `asOf` pinned across pages; failure injection with a stubbed `random` (fails at 0.1, passes at 0.5, never when disabled); refs never fail; `InvalidCursorError`; `getNotice` NotFound for unknown and future ids. **Cursor** round-trip. **Mapper**. **useReadStore**: mark, mark-many returns only newly marked, unmark, per-user isolation. **redact**. |
| T2 | Stale rule transitions; unread counts and the 99+ cap; mark-all scope + undo; component tests for list states (loading, empty-category + Show all, initial error, load-more error keeps items) using a fake `NoticesApi`. |
| T3 | Phone normalisation/validation; OTP verify ok/wrong; `userId` deterministic and phone-free; detail states incl. image-failed and empty body. |
| T4 | Metrics aggregation from `apiEvents`. |

Tests inject `now = 2026-12-31T00:00:00Z`, a deterministic `random`, and an instant `sleep`.

---

## 14. Risks and mitigations

| Risk | Mitigation |
|---|---|
| Parallel tasks conflict | Strict path ownership (§5); T1 freezes contracts and installs all dependencies; contract changes go through the lead (ROADMAP §4). |
| Expired/future results drift with the device clock | `now` injected; tests use a fixed date; `asOf` pinned per feed. |
| Persisted cache shape changes break rehydration | Versioned storage keys + query `buster`. |
| Fixed OTP looks like a security hole | Isolated `mockAuth.ts`, labelled MOCK; README explains the real replacement (server-issued OTP, rate limiting). |
| No crash reporting (Sentry dropped) | Error boundary + logger now; README "before shipping" lists Sentry with source maps and release health. |
| Expired-at-bottom departs from literal "newest first" | Stated in README; one-line revert in the sort. |
| Hashed phone id is guessable | Device-local only; documented; a real backend issues ids. |
| NativeWind / Expo SDK version churn | T1 installs via `npx expo install` and follows the NativeWind install guide for that SDK; versions pinned. |
| **R-1: store Expo Go only runs the latest SDK.** SDK 59 is expected early Jan 2027; after that, store Expo Go rejects our SDK 58 app ("Project is incompatible with this version of Expo Go"). | Stay on SDK 58 (real-user reach is set by Android `minSdk 24` / Android 7+, not the Expo SDK). For reviewers: install the **SDK 58 Expo Go from [expo.dev/go](https://expo.dev/go)** on simulators/emulators, or use the **dev build** (`npm run ios:native` / `npm run android:native`) which needs no Expo Go. README documents both (see §2 Run paths). EAS preview build is future work (§1). |
