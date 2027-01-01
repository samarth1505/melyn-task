# Low-Level Design: Melyn Community Notices

Status: verified against the code on `main` at `2268b48` (192 tests, 28 suites). **The code is the source of truth.** Where this document and [`HLD.md`](./HLD.md) disagree, the code wins; the differences are listed in [Appendix A](#appendix-a-where-the-hld-and-the-code-differ).

**How to read the labels**

| Label | Meaning                             |
| ----- | ----------------------------------- |
| ✅    | Implemented and present on `main`   |
| 🟡    | Proposed or future. **Not built.**  |
| ♻️    | Superseded (the entry says by what) |
| ❌    | Rejected                            |

Paths are relative to the repository root. `symbol` names are the thing to search for; line numbers are avoided because they drift. Decisions and their reasons live in [`DECISIONS.md`](./DECISIONS.md); this file answers "what is it and where is it".

## Table of contents

- [Cheat sheet (one page)](#cheat-sheet-one-page)
- [1. Architecture](#1-architecture)
- [2. Data model and contracts](#2-data-model-and-contracts)
- [3. Mock API](#3-mock-api)
- [4. Query layer](#4-query-layer)
- [5. State stores](#5-state-stores)
- [6. Navigation and auth gate](#6-navigation-and-auth-gate)
- [7. Screens and components](#7-screens-and-components)
- [8. Business rules as implemented](#8-business-rules-as-implemented)
- [9. Styling system](#9-styling-system)
- [10. Accessibility mechanisms](#10-accessibility-mechanisms)
- [11. Error handling and observability](#11-error-handling-and-observability)
- [12. Persistence and config](#12-persistence-and-config)
- [13. Tooling and quality gates](#13-tooling-and-quality-gates)
- [14. Testing map](#14-testing-map)
- [15. Sequence and state diagrams](#15-sequence-and-state-diagrams)
- [16. Performance and reliability notes](#16-performance-and-reliability-notes)
- [17. Security and privacy](#17-security-and-privacy)
- [18. Known limitations and failure modes](#18-known-limitations-and-failure-modes)
- [19. Extension guide](#19-extension-guide)
- [20. Live-change cookbook](#20-live-change-cookbook)
- [Appendix A: where the HLD and the code differ](#appendix-a-where-the-hld-and-the-code-differ)
- [Appendix B: glossary](#appendix-b-glossary)

---

## Cheat sheet (one page)

**What it is.** A React Native + TypeScript app (Expo SDK 58, Expo Router, React Compiler on) for community notices: Login → Notices list → Notice detail → Settings (the `/stats` route). There is no backend. An in-app **mock API** serves `src/data/notices.json` with paging, a random delay and injected failures.

**The three layers** (memorise as **D-S-U**: Data → State → UI)

| Layer     | What lives there                                              | Main folders                                                                                                            |
| --------- | ------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| **Data**  | Mock API, mock auth, storage adapters, events, logger, errors | `src/features/notices/api`, `src/features/auth/api`, `src/shared/{storage,events,logger,errors}`, `src/data`            |
| **State** | TanStack Query hooks, Zustand stores, query keys, persister   | `src/features/*/state`, `src/features/*/hooks`, `src/features/notices/{list,detail}/hooks`, `src/shared/{query,config}` |
| **UI**    | Routes, screens, presentational components, tokens            | `app/`, `src/features/*/screens`, `*Screen.tsx`, `src/features/*/components`, `src/shared/ui`, `src/shared/theme`       |

**The 10 most important files**

| #   | File                                                 | Why it matters                                                             |
| --- | ---------------------------------------------------- | -------------------------------------------------------------------------- |
| 1   | `app/_layout.tsx`                                    | Providers, hydration gate, `Stack.Protected`, toast config, error boundary |
| 2   | `src/features/notices/api/mockNoticesApi.ts`         | Visibility, sort, keyset paging, delay, failures                           |
| 3   | `src/features/notices/api/index.ts`                  | The `noticesApi` singleton and its knobs (page size, delay, failure rate)  |
| 4   | `src/features/notices/list/hooks/useNoticesFeed.ts`  | Infinite query, load more, refresh, stale wiring                           |
| 5   | `src/features/notices/list/NoticesListScreen.tsx`    | Every list state in one `if / else` chain                                  |
| 6   | `src/features/notices/list/components/NoticeRow.tsx` | Card state precedence, dot, badges, a11y label                             |
| 7   | `src/features/notices/state/readStore.ts`            | Per-user persisted read state                                              |
| 8   | `src/shared/query/{queryClient,persister}.ts`        | Cache defaults, 7-day persistence, what gets persisted                     |
| 9   | `src/features/auth/hooks/useLoginFlow.ts`            | The whole login state machine                                              |
| 10  | `src/shared/theme/tokens.ts` + `eslint.config.js`    | The one token file, and the lint rules that enforce the architecture       |

**Numbers worth remembering** (each re-derived from the repo for this document)

| Number                            | Value                                                         | Where                                                           |
| --------------------------------- | ------------------------------------------------------------- | --------------------------------------------------------------- |
| Notices in the file / visible     | **45 / 44** (`ntc_0020` is future-dated)                      | `src/data/notices.json`, `mockNoticesApi.ts` (`sortedVisible`)  |
| Visible per category              | general **14**, service **12**, event **11**, emergency **7** | `notices.json` at the test clock `2026-12-31T00:00:00Z`         |
| Expired / without image           | **15** / **18**                                               | same                                                            |
| Page size                         | **10**                                                        | `src/features/notices/api/index.ts` (`pageSize`)                |
| Delay / failure rate              | **400–900 ms** / **0.2** (~1 in 5)                            | same (`delayMs`, `failureRate`)                                 |
| Failures apply to                 | `listNotices`, `getNotice` only                               | `mockNoticesApi.ts` (`maybeFail`); `listNoticeRefs` never fails |
| Query `staleTime`                 | **30 s**                                                      | `src/shared/query/queryClient.ts`                               |
| Cache `gcTime` = persister maxAge | **7 days**                                                    | `SEVEN_DAYS_MS` in `queryClient.ts`                             |
| Cache buster                      | `'v1-schema1'`                                                | `src/shared/storage/keys.ts` (`QUERY_CACHE_BUSTER`)             |
| OTP / resend / mock send delay    | **`123456`** / **30 s** / **600 ms**                          | `src/features/auth/api/mockAuth.ts`                             |
| Phone digits kept                 | **10** (fixed `+1`)                                           | `formatPhoneMask` in `src/features/auth/api/phone.ts`           |
| Unread badge cap                  | **99+**                                                       | `formatBadgeCount` in `src/features/notices/list/lib/unread.ts` |
| Toast with a screen reader        | **10 s**; positioner height **240**                           | `src/shared/ui/toast.ts`, `app/_layout.tsx`                     |
| Touch target / chip height        | **44 pt** / 36 pt + `hitSlop`                                 | `spacing.touch` in `tokens.ts`; `CategoryChips.tsx`             |
| Title and badge font-scale cap    | **1.6×**                                                      | `ListHeader.tsx`, `UnreadBadge.tsx`                             |
| Tests                             | **192 tests in 28 suites**                                    | `npm test`                                                      |
| Source files in `app/` + `src/`   | **112** (including tests and `notices.json`)                  | `git ls-files app src`                                          |

**Golden rules** (most are lint rules, so breaking them fails a commit)

1. **UI never imports `api/`.** Use a hook. (ESLint `no-restricted-imports`.)
2. **Only `mockNoticesApi.ts` imports `notices.json`.** (ESLint.)
3. **A Zustand store must be named `use…`.** The React Compiler caches calls that do not look like hooks (blocker B-1). (ESLint `no-restricted-syntax`.)
4. **No hex / `rgb()` colour literals outside `tokens.ts`.** (ESLint.)
5. **No `Intl.*` at module top level.** Hermes lacks some constructors (blocker B-5). Convention, not a lint rule.
6. **Key lists by `id`, never by title.** Titles repeat.
7. **No PII in logs, storage keys or query keys.** The phone number lives only in the login hook's memory.
8. **Bump the version when a persisted shape changes** (`melyn.*.v1`, `QUERY_CACHE_BUSTER`).
9. **Meaning is never colour alone; 44 pt targets; Reduce Motion honoured.**
10. **Never use `--no-verify`.** The Husky hooks are the only quality gate (there is no CI).

---

## 1. Architecture

### 1.1 Layers and the dependency direction

```mermaid
flowchart TB
  subgraph UI["UI layer"]
    R["app/ routes (thin)"]
    S["screens and components"]
    SH["shared/ui + shared/theme"]
  end
  subgraph ST["State layer"]
    H["feature hooks"]
    Z["Zustand stores"]
    Q["TanStack Query + persister"]
  end
  subgraph DA["Data layer"]
    API["noticesApi (mock + instrumentation)"]
    AU["mockAuth + phone + userId"]
    SE["storage adapters"]
    EV["apiEvents + logger"]
    J[("notices.json")]
  end
  R --> S
  S --> SH
  S --> H
  S --> Z
  H --> Q
  H --> Z
  Q --> API
  API --> J
  API --> EV
  H --> AU
  Z --> SE
  Q -.-> SE
```

Arrows point from the depending layer to the dependency. UI reaches data only through hooks and stores.

### 1.2 Dependency rules and what enforces them ✅

| Rule                                                        | Enforced by                                                                                                                        | Evidence                                  |
| ----------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| `notices.json` is imported by one file only                 | ESLint `no-restricted-imports` (`JSON_DATA_IMPORT`), switched off for `mockNoticesApi.ts`                                          | `eslint.config.js`                        |
| UI never imports an `api/` folder                           | ESLint `no-restricted-imports` (`API_IMPORT`) for `app/**`, `src/shared/ui/**`, `**/components/**`, `**/screens/**`, `*Screen.tsx` | `eslint.config.js`                        |
| Stores are named `use…`                                     | ESLint `no-restricted-syntax` (`ZUSTAND_STORE_NAMING`), all of `src/**`                                                            | `eslint.config.js`; added for blocker B-1 |
| No colour literals outside `tokens.ts`                      | ESLint `no-restricted-syntax` (`NO_COLOR_LITERALS`) for `app/**` and `src/**`, excluding `tokens.ts` and tests                     | `eslint.config.js`                        |
| Snake_case only in the DTO and mapper                       | **Convention** (no rule)                                                                                                           | `api/dto.ts`, `api/mapper.ts`             |
| Extras (`auth`, `stats`) do not leak into core notices code | **Convention**, with known exceptions (below)                                                                                      | `useUserId` is read by the notices hooks  |

**Honest exceptions** (so nobody is surprised on the call):

- `src/features/notices/state/readStore.ts` and the list and detail hooks import `useUserId` from `features/auth/state/sessionStore`. The per-user keys need it.
- `src/shared/query/persister.ts` imports `isPersistableNoticeKey` from `features/notices/state/queryKeys`, so `shared/` depends on a feature.
- The hooks in `list/hooks` and `detail/hooks` import `noticesApi`. That is allowed: hooks are not in the restricted UI globs.

### 1.3 Module map

| Area             | Folder                                                                  | Role                                                                              |
| ---------------- | ----------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| Routes           | `app/`                                                                  | Five thin files. Each re-exports a screen.                                        |
| Notices core     | `src/features/notices/{model,api,state}`                                | Types, mock API, query keys, read store, refs hook, cache lookup                  |
| Notices list     | `src/features/notices/list`                                             | Screen, components, feed / unread / mark-all hooks, stale rule, feed-health store |
| Notice detail    | `src/features/notices/detail`                                           | Screen, image component, `useNotice`                                              |
| Auth             | `src/features/auth/{api,hooks,screens,state}`                           | Mock OTP, phone rules, user id, login flow hook, screen, session store            |
| Stats / Settings | `src/features/stats`                                                    | Metrics store, collection wiring, the Settings screen                             |
| Shared           | `src/shared/{config,errors,events,logger,query,storage,theme,ui,utils}` | Cross-feature infrastructure and UI kit                                           |
| Data             | `src/data/notices.json`                                                 | The 45 records                                                                    |

### 1.4 File-tree index (all 112 tracked files in `app/` and `src/`)

```text
app/
  _layout.tsx                  Providers, hydration gate, Stack.Protected, Toaster props, ErrorBoundary export
  index.tsx                    -> NoticesListScreen
  login.tsx                    -> LoginScreen
  notice/[id].tsx              -> NoticeDetailScreen (reads the id param)
  stats.tsx                    -> StatsScreen (the Settings page)
src/
  data/notices.json            The 45 source records (snake_case)
  global.css                   Tailwind directives only
  features/
    auth/
      api/mockAuth.ts          MOCK_OTP, requestOtp (600 ms), verifyOtp, InvalidOtpError, RESEND_COOLDOWN_MS
      api/phone.ts             NANP rules: toNanp10, isValidPhone, toE164, last4, formatPhoneMask
      api/userId.ts            deriveUserId = SHA-256('melyn-mock-v1:' + E.164)
      api/__tests__/           mockAuth, phone, userId tests
      hooks/useLoginFlow.ts    Login state machine (steps, errors, 30 s cooldown)
      hooks/__tests__/         useLoginFlow test
      screens/LoginScreen.tsx  Presentation only
      state/sessionStore.ts    useSessionStore (SecureStore), useUserId, isSignedIn
    notices/
      model/types.ts           Notice, NoticePage, NoticeRef, Category, CategoryFilter, Priority
      model/categories.ts      Chip order, labels
      api/NoticesApi.ts        The interface
      api/dto.ts               NoticeDto (snake_case)
      api/mapper.ts            toNotice(dto, asOf)
      api/cursor.ts            encodeCursor / decodeCursor
      api/mockNoticesApi.ts    createMockNoticesApi + noticesData
      api/instrument.ts        withInstrumentation -> apiEvents
      api/index.ts             noticesApi singleton (the knobs)
      api/__tests__/           cursor, mapper, mockNoticesApi tests
      state/queryKeys.ts       noticeKeys, isPersistableNoticeKey
      state/readStore.ts       useReadStore, useIsRead
      state/useNoticeRefs.ts   Refs query (badges, mark-all)
      state/findCachedNotice.ts  Cache-seeded detail lookup
      state/__tests__/         readStore, findCachedNotice tests
      list/NoticesListScreen.tsx  List screen and its state chain
      list/components/         CategoryChips, CategoryPill, ListFooter, ListHeader, ListSkeleton,
                               MoreActionsSheet, NoticeRow, StaleBanner, UnreadBadge (+ __tests__/)
      list/hooks/              useNoticesFeed, useUnreadCounts, useMarkAllRead (+ __tests__/)
      list/lib/                feed (flattenPages), staleRule, unread, formatUpdatedAt (+ __tests__/)
      list/state/feedHealthStore.ts  Per-feed success / failure times (memory)
      list/testing/fakeNoticesApi.tsx  Test helper: fake API + providers
      detail/NoticeDetailScreen.tsx  Detail screen and its states
      detail/components/NoticeImage.tsx  Inset image, shimmer, fallback
      detail/hooks/useNotice.ts  Cache-seeded by-id query
      detail/__tests__/        NoticeDetailScreen test
    stats/
      screens/StatsScreen.tsx  Settings page
      state/metricsStore.ts    useMetricsStore + derived helpers
      startMetricsCollection.ts  apiEvents -> metrics
      __tests__/               StatsScreen, metricsStore tests
  shared/
    config/env.ts              EXPO_PUBLIC_MOCK_FAILURES_ENABLED
    config/devSettingsStore.ts useDevSettingsStore (failures switch)
    errors/errors.ts           ApiError, NetworkError, NotFoundError, InvalidCursorError
    events/emitter.ts          Tiny synchronous emitter
    events/apiEvents.ts        ApiEvent type + the apiEvents emitter
    logger/logger.ts           Levelled logger + initApiLogging
    logger/redact.ts           Key redaction
    query/queryClient.ts       Client defaults, SEVEN_DAYS_MS
    query/persister.ts         AsyncStorage persister + persistOptions
    storage/asyncStorage.ts    AsyncStorage + zustand JSON storage
    storage/secureStorage.ts   SecureStore adapter for zustand
    storage/keys.ts            STORAGE_KEYS, QUERY_CACHE_BUSTER
    theme/tokens.ts            Colours, type, spacing, radii, shadow, motion
    ui/                        AppText, BackButton, Button, EmptyState, ErrorFallback, ErrorState,
                               FirstLoadEntrance, HeaderActions, HeaderButton, Icon, PressableScale,
                               PriorityBadge, Screen, Skeleton, Spinner, Tag, toast, useEasedProgress
    utils/formatDate.ts        formatDate, formatRelativeTime, formatNoticeDate
    utils/sleep.ts             sleep(ms)
```

Every `__tests__/` folder is covered in [section 14](#14-testing-map).

---

## 2. Data model and contracts

### 2.1 Domain types ✅ (`src/features/notices/model/types.ts`)

| Type             | Shape                                                                                                                                                             |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Category`       | `'emergency' \| 'event' \| 'service' \| 'general'`                                                                                                                |
| `CategoryFilter` | `'all' \| Category`                                                                                                                                               |
| `Priority`       | `'high' \| 'normal'`                                                                                                                                              |
| `Notice`         | `{ id, title, body (may be ''), category, priority, department, publishedAt (ISO string), expiresAt (ISO string or null), imageUrl (string or null), isExpired }` |
| `NoticePage`     | `{ items: Notice[], nextCursor: string \| null, total: number }` (`total` is the category-filtered count)                                                         |
| `NoticeRef`      | `{ id, category }`. Powers badges and mark-all.                                                                                                                   |

Dates are **ISO strings, not `Date`**. The query cache is persisted as JSON, and a `Date` would come back as a string after a restart. `isExpired` is computed by the API against the request's `asOf`.

`src/features/notices/model/categories.ts` holds `CATEGORY_FILTER_ORDER` (`all, emergency, event, service, general`), `CATEGORY_ORDER`, `CATEGORY_LABELS` and `categoryLabel()`.

### 2.2 The `NoticesApi` interface ✅ (`src/features/notices/api/NoticesApi.ts`)

```ts
interface NoticesApi {
  listNotices(p: { category: CategoryFilter; cursor: string | null }): Promise<NoticePage>;
  getNotice(id: string): Promise<Notice>; // NotFoundError if unknown or future-dated
  listNoticeRefs(): Promise<NoticeRef[]>; // all visible notices; never fails
}
```

The app uses one instance: `noticesApi` from `src/features/notices/api/index.ts` (mock wrapped by `withInstrumentation`). Use it **only inside hooks**.

### 2.3 DTO → model mapper ✅ (`api/dto.ts`, `api/mapper.ts`)

`NoticeDto` is the raw JSON record (`published_at`, `expires_at`, `image_url`). `toNotice(dto, asOf)` renames the fields to camelCase and computes

```ts
isExpired = dto.expires_at !== null && Date.parse(dto.expires_at) < Date.parse(asOf);
```

The comparison is **numeric** (epoch ms), not lexical: the data has second precision (`…:00Z`) while `toISOString()` adds milliseconds, so a string compare would mishandle exact boundaries (comment in `mapper.ts`).

### 2.4 Error classes ✅ (`src/shared/errors/errors.ts`)

| Class                | `kind` value       | Thrown when                                                         |
| -------------------- | ------------------ | ------------------------------------------------------------------- |
| `NetworkError`       | `'network'`        | The injected failure (`maybeFail`)                                  |
| `NotFoundError`      | `'not-found'`      | `getNotice` for an unknown or future-dated id                       |
| `InvalidCursorError` | `'invalid-cursor'` | `decodeCursor` gets garbage, or a payload that fails the type guard |

All extend the abstract `ApiError`. `isApiError(e)` is the type guard. **Branch on `kind`, never on the message.** Note the `kind` strings are lower-case (`'not-found'`), not the class names. Separately, `InvalidOtpError` (in `mockAuth.ts`, `kind = 'invalid-otp'`) extends `Error`, **not** `ApiError`.

---

## 3. Mock API

File: `src/features/notices/api/mockNoticesApi.ts`. It is a factory, `createMockNoticesApi(deps)`, so tests can inject everything non-deterministic.

### 3.1 Injected dependencies (`MockNoticesApiDeps`)

| Dep               | App value (`api/index.ts`)                             | In tests                              |
| ----------------- | ------------------------------------------------------ | ------------------------------------- |
| `data`            | `noticesData` (the JSON)                               | A fixture or the same data            |
| `now`             | `() => new Date()`                                     | A fixed date (`2026-12-31T00:00:00Z`) |
| `random`          | `Math.random`                                          | A deterministic stub                  |
| `sleep`           | `sleep` (`setTimeout`)                                 | Instant                               |
| `delayMs`         | `[400, 900]`                                           | Any                                   |
| `failureRate`     | `0.2`                                                  | Any                                   |
| `failuresEnabled` | `() => useDevSettingsStore.getState().failuresEnabled` | A constant                            |
| `pageSize`        | `10`                                                   | Any                                   |

### 3.2 Visibility, sort key, cursor

- **Visibility:** a notice is visible if `Date.parse(published_at) <= asOf`. This drops `ntc_0020` (2027-03-03). That is the only filter; expired notices stay visible.
- **Sort key** (`compareNotices`): `(isExpired ? 1 : 0)` ascending, then `publishedAt` **descending**, then `id` ascending. Active first, expired last, newest first in each group, and a deterministic tie-break (`ntc_0004` before `ntc_0019`, which share a timestamp).
- **Cursor** (`api/cursor.ts`): `base64(JSON.stringify({ v: 1, asOf, g, p, id }))`. `g` is the sort group of the last item (0 active, 1 expired), `p` its `publishedAt`, `id` its id. It is opaque to callers. `decodeCursor` throws `InvalidCursorError` for non-base64, for JSON that is not a cursor, or for `v !== 1`.
- **Pinned `asOf`:** page 1 uses `now()`; every later page uses the `asOf` inside the cursor. So a notice cannot flip from active to expired between pages and appear twice.

### 3.3 Paging algorithm

```text
listNotices({ category, cursor }):
  await sleep(min + random() * (max - min))          # the delay (one random() call)
  if failuresEnabled() && random() < failureRate:    # a second random() call
      throw NetworkError
  decoded = cursor ? decodeCursor(cursor) : null      # may throw InvalidCursorError
  asOf    = decoded ? decoded.asOf : now().toISOString()
  sorted  = data.filter(published_at <= asOf).map(toNotice(_, asOf)).sort(compareNotices)
  filtered = category == 'all' ? sorted : sorted.filter(n => n.category == category)
  start   = decoded ? index of first item whose key sorts AFTER (g, p, id) : 0
            (no such item -> filtered.length, i.e. an empty page)
  items   = filtered.slice(start, start + pageSize)
  hasMore = start + items.length < filtered.length
  nextCursor = hasMore ? encodeCursor({ v:1, asOf, g:last.isExpired?1:0, p:last.publishedAt, id:last.id })
                       : null
  return { items, nextCursor, total: filtered.length }
```

`getNotice(id)`: delay, failure roll, `asOf = now()`, find by id; missing **or** `published_at > asOf` → `NotFoundError`.

### 3.4 Failure injection, delay, and what never fails

- Delay is `min + random() * (max - min)`: a continuous value in 400–900 ms, not an integer.
- The failure roll happens **after** the delay, so failed requests also take time. Each call consumes up to two `random()` values (delay, then failure). Tests rely on that order.
- The switch is `useDevSettingsStore.failuresEnabled` (default from `EXPO_PUBLIC_MOCK_FAILURES_ENABLED`, default `true`), read at call time through `getState()`.
- **`listNoticeRefs` never fails:** it does the delay, then `sortedVisible(now()).map(({id, category}) => …)`. That keeps badges and mark-all reliable. This is a deliberate mock simplification.

### 3.5 Instrumentation ✅ (`api/instrument.ts`)

`withInstrumentation(api)` wraps each method and emits an `ApiEvent { op, durationMs, outcome, errorKind?, meta? }` on `apiEvents` after success or failure. `meta` carries only `{ category, hasCursor }` for `listNotices`. `durationMs` includes the artificial delay. The logger and the metrics store subscribe; the wrapped API never changes for new consumers.

---

## 4. Query layer

### 4.1 Query client defaults ✅ (`src/shared/query/queryClient.ts`)

| Option        | Value      | Why                                                                                     |
| ------------- | ---------- | --------------------------------------------------------------------------------------- |
| `networkMode` | `'always'` | The mock never uses the network, so queries must not pause as "offline"                 |
| `retry`       | `false`    | Every failure lands in a visible state with an explicit Retry; the 1-in-5 stays visible |
| `staleTime`   | `30_000`   | No refetch when returning from detail within 30 s                                       |
| `gcTime`      | 7 days     | Equal to the persister `maxAge`, so persisted queries are not garbage-collected         |

### 4.2 Query keys ✅ (`src/features/notices/state/queryKeys.ts`)

| Key                                 | Value                           |
| ----------------------------------- | ------------------------------- |
| `noticeKeys.feed(userId, category)` | `['notices', userId, category]` |
| `noticeKeys.byId(userId, id)`       | `['notice', userId, id]`        |
| `noticeKeys.refs(userId)`           | `['notice-refs', userId]`       |

`userId` is in every key, so caches are isolated per user. `isPersistableNoticeKey(key)` is true when the first segment is a string starting with `notice` (covers all three).

### 4.3 The persister ✅ (`src/shared/query/persister.ts`)

| Setting                | Value                                                                            |
| ---------------------- | -------------------------------------------------------------------------------- |
| Backend and key        | AsyncStorage, key `melyn.query.v1` (`STORAGE_KEYS.query`)                        |
| `maxAge`               | 7 days (`SEVEN_DAYS_MS`)                                                         |
| `buster`               | `'v1-schema1'` (`QUERY_CACHE_BUSTER`). Bump it when the persisted shape changes. |
| `shouldDehydrateQuery` | `query.state.data !== undefined && isPersistableNoticeKey(query.queryKey)`       |

The predicate is "**has data**", not "status is success". A failed background refetch flips the status to `error` but keeps the data; gating on success would drop the feed from disk and lose the offline experience after a restart (blocker **B-2**, guarded by `persister.test.ts`).

### 4.4 `useNoticesFeed(category)` ✅ (`list/hooks/useNoticesFeed.ts`)

- `useInfiniteQuery` with key `noticeKeys.feed(userId ?? 'anonymous', category)`, `initialPageParam: null`, `getNextPageParam: p => p.nextCursor`, `enabled: userId !== null`.
- The `queryFn` records the outcome in the feed-health store. **A failure is recorded only when it is not a load-more** (`fetchMeta?.fetchMore == null`), so a load-more failure never raises the stale banner.
- **Items:** `flattenPages(pages)` (`list/lib/feed.ts`) flattens and **de-duplicates by id**, memoised on `pages`.
- **Load more:** `loadMore()` runs `fetchNextPage()` only if `hasNextPage && !isFetchingNextPage && !isFetchNextPageError`. `retryLoadMore()` (footer Retry) bypasses the error guard on purpose.
- **Refresh:** `refresh()` is **out of band**. It calls `noticesApi.listNotices({ category, cursor: null })` directly (not `refetch()`, which would re-request every loaded page), then `setQueryData(key, { pages: [page1], pageParams: [null] })` and records a success. On failure it records a failure and shows `toast.error("Couldn't refresh", { action: { label: 'Retry', … } })`. The list stays as it was. A second call while refreshing is ignored.
- **Returned flags:**

| Flag               | Exact definition                                    |
| ------------------ | --------------------------------------------------- |
| `isInitialLoading` | `!hasData && query.isFetching`                      |
| `isInitialError`   | `!hasData && query.isError`                         |
| `isEmpty`          | `hasData && pages[0].total === 0`                   |
| `isStale`          | `isFeedStale(hasData, health, query.dataUpdatedAt)` |
| `isLoadMoreError`  | `query.isFetchNextPageError`                        |
| `total`            | `pages[0].total` (0 when no data)                   |
| `lastUpdatedAt`    | `query.dataUpdatedAt`                               |

`hasData` means `pages !== undefined`.

### 4.5 The stale rule ✅ (`list/lib/staleRule.ts`, `list/state/feedHealthStore.ts`)

```ts
isStale = hasData && health.lastFailureAt > Math.max(health.lastSuccessAt, dataUpdatedAt);
```

- `health` is per feed (`feedHealthKey = userId:category`) and lives **in memory only**; it resets on restart.
- `dataUpdatedAt` counts as a success. That is what makes a feed restored from disk on launch go stale when its first refetch fails (the session has recorded no success yet).
- No data + failure is **not** stale: it is the full-screen error instead.
- It clears on the next success for that feed (any successful request, including load-more, records success).

### 4.6 `useNotice(userId, id)` ✅ (`detail/hooks/useNotice.ts`)

`useQuery` with key `noticeKeys.byId(userId, id)` and `queryFn: noticesApi.getNotice(id)`. It is **cache-seeded**:

- `initialData: findCachedNotice(queryClient, userId, id)` scans every `['notices', userId]` feed cache for the id, skipping entries that are not `InfiniteData` (blocker **B-4**).
- `initialDataUpdatedAt` is the newest `dataUpdatedAt` across the user's feed caches. So opening from a fresh list makes **no request**; opening from a list older than `staleTime` refetches in the background, and if that fails the cached copy stays on screen.
- A cold deep link finds nothing cached and fetches by id, so it gets real loading, NotFound and network-error states.

### 4.7 `useNoticeRefs()` ✅ (`state/useNoticeRefs.ts`)

`useQuery` on `noticeKeys.refs(userId)` (or `['notice-refs','anonymous']`, disabled, with no user) calling `listNoticeRefs`. It never fails, is persisted, and works offline. It is the source for unread counts and mark-all.

---

## 5. State stores

All stores are Zustand v5 and are **named `use…`** (lint-enforced). Outside React call them with `.getState()` / `.setState()`.

| Store                 | File                                             | Shape                                                                     | Actions                                                  | Persistence                             | Read by                                                                         |
| --------------------- | ------------------------------------------------ | ------------------------------------------------------------------------- | -------------------------------------------------------- | --------------------------------------- | ------------------------------------------------------------------------------- |
| `useSessionStore`     | `features/auth/state/sessionStore.ts`            | `session: { userId, phoneLast4, signedInAt } \| null`, `hydrated`         | `signIn(session)`, `signOut()`                           | **SecureStore**, key `melyn.session.v1` | `_layout` (gate), `useUserId()` (everywhere), Stats (`signOut`)                 |
| `useReadStore`        | `features/notices/state/readStore.ts`            | `byUser[userId][noticeId] = readAtMs`, `hydrated`                         | `markRead`, `markManyRead → newlyMarked[]`, `unmarkMany` | **AsyncStorage**, key `melyn.read.v1`   | `useIsRead` (rows), `useUnreadCounts`, `useMarkAllRead`, detail screen          |
| `useDevSettingsStore` | `shared/config/devSettingsStore.ts`              | `failuresEnabled`, `hydrated`                                             | `setFailuresEnabled`                                     | **AsyncStorage**, key `melyn.dev.v1`    | `api/index.ts` (`getState()` at call time), Stats switch, `_layout` (hydration) |
| `useMetricsStore`     | `features/stats/state/metricsStore.ts`           | `requestCount`, `failureCount`, `totalLatencyMs`, `lastSuccessAt \| null` | `record(outcome, durationMs)`, `reset()`                 | none (memory, per session)              | Stats screen                                                                    |
| `useFeedHealthStore`  | `features/notices/list/state/feedHealthStore.ts` | `byFeed[userId:category] = { lastSuccessAt, lastFailureAt }`              | `recordSuccess`, `recordFailure`                         | none (memory)                           | `useNoticesFeed`                                                                |

Details that matter:

- **Hydration flag.** The three persisted stores set `hydrated: true` from `onRehydrateStorage`. `partialize` keeps `hydrated` out of storage (only `session`, `byUser`, `failuresEnabled` are written).
- **`useSessionStore.signIn/signOut`** log `auth.signIn` / `auth.signOut` (no phone). **Logout clears only the session.** Read state and the query cache stay, keyed per user, so signing back in restores them.
- **`useReadStore.markRead`** is a no-op for an already-read id; **`markManyRead`** returns **only** the newly marked ids (that is what makes Undo exact); **`unmarkMany`** deletes the given ids.
- **Per-row selector:** `useIsRead(id)` subscribes to one boolean, so marking one notice re-renders one row.
- **Metrics derived values** are pure functions (`failureRate`, `avgLatencyMs`, 0 when there are no requests) plus `use…` selectors. `startMetricsCollection()` subscribes once (idempotent) to `apiEvents`, so the counts include **all** ops, `listNoticeRefs` too.

### 5.1 The hydration gate ✅ (`app/_layout.tsx`, `RootNavigator`)

```ts
const ready = !isRestoring && sessionHydrated && readHydrated && devHydrated;
```

- `SplashScreen.preventAutoHideAsync()` runs at module load. An effect calls `hideAsync()` when `ready` becomes true. While not ready, `RootNavigator` returns `null`.
- `isRestoring` comes from TanStack's `useIsRestoring()` (the persisted query cache).
- Purpose: no "unread flash" (rows rendered before read state loaded) and no login flash (signed-in user shown Login for a frame).

---

## 6. Navigation and auth gate

Expo Router, file-based. The routes:

| File                  | Route         | Screen               | Header                                                                           | Guard          |
| --------------------- | ------------- | -------------------- | -------------------------------------------------------------------------------- | -------------- |
| `app/index.tsx`       | `/`           | `NoticesListScreen`  | `headerShown: false` (the list draws its own fixed header)                       | signed in      |
| `app/notice/[id].tsx` | `/notice/:id` | `NoticeDetailScreen` | `title: ''`, `headerBackVisible: false`, `headerLeft: BackButton` (48 pt target) | signed in      |
| `app/stats.tsx`       | `/stats`      | `StatsScreen`        | `title: 'Settings'`, `presentation: 'modal'`                                     | signed in      |
| `app/login.tsx`       | `/login`      | `LoginScreen`        | `headerShown: false`                                                             | signed **out** |

- **The Settings page is the `/stats` route** (the file and folder kept the old name; the screen title says "Settings"). The gear button does `router.push('/stats')`.
- **Gate:** `<Stack.Protected guard={signedIn}>` wraps index, notice and stats; `<Stack.Protected guard={!signedIn}>` wraps login. `signedIn` is `useSessionStore(s => s.session !== null)`. Logout (`signOut`) flips the guard and Expo Router shows Login with no explicit navigation.
- **Shared stack options:** solid header `colors.bg`, no shadow, `headerTintColor`/title colour `colors.text`, semibold title, `contentStyle` `colors.bg`. No blur or glass, so iOS and Android match.
- **Provider order:** `GestureHandlerRootView` → `SafeAreaProvider` → `PersistQueryClientProvider` → (`BottomSheetModalProvider` → `RootNavigator`) and, as a sibling, `<Toaster/>`.
- **Error boundary:** `app/_layout.tsx` exports `ErrorBoundary`, which renders `ErrorFallback` (section 11).
- The app scheme is `melyn` (`app.json`), so `melyn://notice/<id>` is the deep-link shape. 🟡 Deep-link behaviour while signed out is not covered by a test.

---

## 7. Screens and components

### 7.1 Notices list ✅ (`src/features/notices/list/NoticesListScreen.tsx`)

**Component tree**

```text
Screen (padded=false, edges top+bottom)
├─ ListHeader                      title "Notices" + UnreadBadge, HeaderActions (⋯ More actions, ⚙ Settings)
├─ CategoryChips                   tablist: All · Emergency · Event · Service · General (+ quiet counts)
├─ StaleBanner                     only when feed.isStale
├─ <body>                          exactly one of: ListSkeleton | ErrorState | EmptyState | FlashList
│   └─ FlashList → NoticeRow (memo) per item, ListFooter as the footer, RefreshControl (teal)
└─ MoreActionsSheet                bottom sheet (BottomSheetModal) with "Mark all as read"
```

**Hooks used:** `useNoticesFeed(category)`, `useUnreadCounts()`, `useMarkAllRead(category)`, `useRouter`, `useIsFocused`. Local state: `category` (default `'all'`), `entranceArmed`.

**State table** (the body is an `if / else if` chain, so the **first** matching row wins)

| #   | State                 | Exact condition                                    | UI                                                                                                           |
| --- | --------------------- | -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| 1   | Initial loading       | `feed.isInitialLoading` (`!hasData && isFetching`) | `ListSkeleton`: 6 card-shaped placeholders, one "Loading notices" progressbar                                |
| 2   | Initial error         | `feed.isInitialError` (`!hasData && isError`)      | `ErrorState` "Couldn't load notices" + "Try again" (`retryInitial` → `refetch`)                              |
| 3   | Empty, all            | `feed.isEmpty` and `category === 'all'`            | `EmptyState` "No notices yet"                                                                                |
| 4   | Empty, category       | `feed.isEmpty` and `category !== 'all'`            | `EmptyState` "No {category} notices" + **Show all** (sets `category` to `all`)                               |
| 5   | List                  | otherwise                                          | `FlashList` of `NoticeRow`                                                                                   |
| –   | Stale (overlay)       | `feed.isStale`, **in addition to** 3–5             | `StaleBanner` above the body: "Showing saved notices · Updated {…}. May be out of date." + Retry (`refresh`) |
| –   | Load-more in progress | footer: `isFetchingNextPage`                       | footer spinner "Loading more notices"                                                                        |
| –   | Load-more error       | footer: `isLoadMoreError`                          | inline "Couldn't load more" + Retry (`retryLoadMore`); items stay; **no** stale banner                       |
| –   | End of list           | footer: `!hasNextPage`                             | "You're all caught up · {total} notices"                                                                     |
| –   | Refresh error         | `refresh()` fails                                  | list stays, toast "Couldn't refresh" + Retry, and the feed goes stale                                        |

Notes: empty-category is unreachable with the bundled data (every category has notices), so it is covered by tests only. The footer order is spinner, then error, then end message. `onEndReachedThreshold` is `0.5`.

**First-screenful entrance:** `entranceArmed` starts `true`, a timer closes it 1200 ms after the first items appear (`ENTRANCE_WINDOW_MS`), and only the first 6 rows (`ENTRANCE_ROWS`) get an `entranceIndex`. So pagination, refresh and returning to the list never animate.

**`holdReadStyle`:** rows get `holdReadStyle={!isFocused}`. While the list is covered by the detail screen (which marks the notice read), the row keeps its old look; when the list is focused again the dot fades and the title eases (`NoticeRow`, `useEasedProgress`).

### 7.2 Notice detail ✅ (`src/features/notices/detail/NoticeDetailScreen.tsx`)

```text
Screen (padded=false)
└─ ScrollView
   ├─ NoticeImage (only if imageUrl)     inset 2:1 card
   └─ content (px-gutter)
      ├─ title (subtitle, role header)
      ├─ meta row: "{department} · {absolute date}", PriorityBadge (if high), Tag "Expired" (if expired), Tag {category}
      └─ body (max-w-measure) or muted "No further details provided."
```

Hooks: `useNotice(userId ?? '', id)`, `useUserId`, `useRouter`. An effect calls `useReadStore.getState().markRead(userId, notice.id)` whenever `notice` and `userId` exist; `markRead` is idempotent, so it effectively runs once.

| State         | Exact condition                                                            | UI                                                                                        |
| ------------- | -------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| Loading       | `isPending` (no cached data, fetching)                                     | `DetailSkeleton` (image box + text lines)                                                 |
| Not found     | `isError && !notice` and `isApiError(error) && error.kind === 'not-found'` | "This notice isn't available" + **Back** (`back()` if `canGoBack()`, else `replace('/')`) |
| Network error | `isError && !notice`, any other error                                      | `ErrorState` "Couldn't load this notice" + Try again (`refetch`)                          |
| Loaded        | otherwise (includes a cached copy whose refetch failed)                    | the tree above                                                                            |
| Empty body    | `notice.body.trim() === ''`                                                | muted "No further details provided."                                                      |
| No image      | `imageUrl === null`                                                        | image block omitted entirely                                                              |

**`NoticeImage`** (`detail/components/NoticeImage.tsx`): a reserved `aspect-[2/1]` box with `rounded-card` (**14**) inside 20 pt gutters. While loading it shows the shared `Skeleton` shimmer over the box (removed on `onLoad`); on `onError` it shows a static icon + "Image unavailable" (`example.invalid` for `ntc_0016`), with **no retry loop**. The box has the same size in every state, so nothing jumps. The fade-in is 0 under Reduce Motion.

### 7.3 Login ✅ (`features/auth/screens/LoginScreen.tsx`, `features/auth/hooks/useLoginFlow.ts`)

The screen is presentation only; `useLoginFlow()` owns everything. Two steps.

| Step    | Fields                                                       | Primary action                                                                    | Errors (inline, under the current field)                                                                                       |
| ------- | ------------------------------------------------------------ | --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `phone` | fixed "+1" box, masked phone input (`(604) 555-0123`)        | **Send code** (label "Sending…" while submitting)                                 | invalid number → "Enter a valid 10-digit US or Canadian phone number."; unexpected → "Something went wrong. Please try again." |
| `otp`   | 6-digit code input (`oneTimeCode`, `sms-otp`, `maxLength` 6) | **Verify** ("Verifying…"); **Change number**; **Resend** ("Resend in Ns" until 0) | short → "Enter the 6-digit code."; wrong → "That code is incorrect." and the field clears; unexpected → generic                |

An always-visible hint reads "MOCK: use code 123456" (a deviation, see DECISIONS). After a successful `verifyOtp`, `useSessionStore.getState().signIn(session)` flips the gate and the list appears.

### 7.4 Settings (`/stats`) ✅ (`features/stats/screens/StatsScreen.tsx`)

```text
Screen → ScrollView
├─ card: Metric rows "Requests", "Failure rate", "Average latency", "Last successful sync"
├─ Button "Reset metrics" (primary, shadow)                        → useMetricsStore.reset()
├─ "Developer": Pressable role=switch "Simulate failures"          → useDevSettingsStore.setFailuresEnabled(!on)
├─ Pressable "Version {x}" (long-press throws in render)           → proves the error boundary
└─ Button "Log out" (dangerSoft, shadow), last, with a top rule    → useSessionStore.signOut()
```

"Last successful sync" is `Never` or `formatRelativeTime(lastSuccessAt, now)` with a 1 s `useNow` tick. The page title "Settings" comes from the route options. There is **no "Trigger test error" button**: it is the long-press on the version row (the HLD says a button).

### 7.5 Shared component catalogue

| Component (`src/shared/ui/…` unless noted)     | Props                                                                                                                      | Notes                                                                                                        |
| ---------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `Screen`                                       | `children`, `padded=true`, `edges=['bottom']`, `className`                                                                 | SafeAreaView + page background                                                                               |
| `AppText`                                      | `variant: title\|subtitle\|body\|meta\|caption`, `muted`, `className`, any `Text` prop                                     | Adds a default weight and colour only when the caller did not set one                                        |
| `Button`                                       | `title`, `variant: primary\|secondary\|ghost\|danger\|dangerSoft`, `disabled`, `shadow`, `accessibilityLabel`, `className` | 44 pt min height, `PressableScale`, disabled = 40 % opacity + `accessibilityState`                           |
| `Tag`                                          | `label`, `tone: neutral\|danger\|expired`, `icon`, `className`                                                             | Label carries the meaning; icon is decoration                                                                |
| `PriorityBadge`                                | `category`, `expired`                                                                                                      | A `Tag` "High priority" + alert icon; tone `expired` > `danger` (emergency) > `neutral`                      |
| `CategoryPill` (`notices/list/components`)     | `category`, `expired?`                                                                                                     | Icon + label; neutral outline on expired                                                                     |
| `UnreadBadge` (`notices/list/components`)      | `count`                                                                                                                    | Teal circle; `null` at 0; "99+" above 99; label "N unread notice(s)"                                         |
| `HeaderButton`                                 | `icon`, `label`, `onPress`, `ref`                                                                                          | 44 pt icon button                                                                                            |
| `HeaderActions`                                | `onMoreActions`, `moreButtonRef`                                                                                           | ⋯ then ⚙; the gear does `router.push('/stats')`                                                              |
| `MoreActionsSheet` (`notices/list/components`) | `ref` (`present`/`dismiss`), `category`, `unreadCount`, `onMarkAllRead`, `onDismiss`                                       | `@gorhom/bottom-sheet` modal                                                                                 |
| `CategoryChips` (`notices/list/components`)    | `selected`, `counts`, `onSelect`                                                                                           | `role=tablist`; each chip `role=tab`                                                                         |
| `NoticeRow` (`notices/list/components`)        | `notice`, `onPress(id)`, `entranceIndex?`, `holdReadStyle?`                                                                | `memo`; also exports `cardStateClass`, `noticeRowLabel`                                                      |
| `StaleBanner`, `ListFooter`, `ListSkeleton`    | see 7.1                                                                                                                    |                                                                                                              |
| `Skeleton`                                     | `className`, `ViewProps`                                                                                                   | Slow opacity pulse (1400 ms cycle, `motion.shimmer`); static under Reduce Motion; hidden from screen readers |
| `PressableScale`                               | `Pressable` props (minus `style`), `style` (static), `ref`                                                                 | Scales to 0.98 over 120 ms; no scale under Reduce Motion                                                     |
| `FirstLoadEntrance`                            | `index?`, `children`                                                                                                       | Fade + 8 pt rise, 40 ms stagger; passes through when `index` is undefined or Reduce Motion                   |
| `useEasedProgress(on, duration)`               | returns a shared value 0→1                                                                                                 | Jumps to the target under Reduce Motion                                                                      |
| `ErrorState`, `EmptyState`, `Spinner`          | see file headers                                                                                                           | `ErrorState` has `role=alert`; `Spinner` is a labelled progressbar                                           |
| `BackButton`                                   | none                                                                                                                       | `back()` if possible else `replace('/')`; label "Back"                                                       |
| `Icon`                                         | `name` (Ionicons), `size=20`, `color: ColorToken`                                                                          | Always hidden from screen readers                                                                            |
| `ErrorFallback`                                | `{ error, retry }` (Expo Router `ErrorBoundaryProps`)                                                                      | Friendly copy; logs name + message                                                                           |
| `toast` (`toast.ts`)                           | `success / error / info(message, { description?, action?: {label, onPress}, duration? })`, `dismiss`                       | Thin wrapper over `sonner-native`; announces; longer with a screen reader                                    |

---

## 8. Business rules as implemented

### 8.1 Ordering, expiry and future notices ✅

- **Order:** active first, then expired; inside each group newest `publishedAt` first; ties by `id` ascending. The sort lives in the mock API, never in the UI.
- **Expired** notices are **shown** (tagged, muted) and always sit after every active one, emergency included.
- **Future-dated** notices (`ntc_0020`) are excluded everywhere (list, refs, and `getNotice` → NotFound).
- **Expiry is evaluated when the data is fetched** (`asOf`), not when it is displayed. 🟡 Deriving it at display time is a README proposal, not built (section 18).

### 8.2 Card state precedence (`cardStateClass` in `NoticeRow.tsx`)

Memorise: **expired > emergency > unread > read** (first match wins).

```mermaid
flowchart TD
  A{"isExpired?"} -- yes --> E["muted surface, neutral border"]
  A -- no --> B{"category = emergency?"}
  B -- yes --> F["red tint and red edge (read or unread)"]
  B -- no --> C{"unread?"}
  C -- yes --> G["light teal-green (service) tint"]
  C -- no --> H["plain white card, subtle border"]
```

| Element                     | Rule                                                                                                                    | Code                       |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------- | -------------------------- |
| Unread dot (label "Unread") | **grey** if expired, **red** if emergency, **teal** otherwise. Hidden once read.                                        | `dotColor` in `NoticeRow`  |
| Title                       | bold while unread, regular once read                                                                                    | `shownRead` in `NoticeRow` |
| Category pill               | icon + label on every card; Event wears the Service colours; General is an outline pill; all neutral outline on expired | `CategoryPill.tsx`         |
| "High priority" badge       | on **every** high-priority notice: neutral colours normally, red on emergency, Expired-label colours on expired         | `PriorityBadge.tsx`        |
| Expired label               | compact clock icon + "Expired" (`Tag tone="expired"`), top right                                                        | `NoticeRow`                |

The tint follows **state, not category** (a user decision that deviates from the PM's CR-003, see DECISIONS). Meaning never rests on tint: pill, dot, weight, label and badge carry it.

### 8.3 Unread badge, chip counts, mark all

- **Counts** (`useUnreadCounts`, `computeUnreadCounts`): unread = refs minus the user's read map, grouped by category, with `all` = total. They come from `listNoticeRefs`, so they are right **before** the user scrolls, and they update instantly because they read `useReadStore`.
- **Header badge follows the filter:** `useMarkAllRead(category).unreadCount` is `counts[category]`, and the screen passes it to `ListHeader`. On "All" it equals the total. (It overrides CR-002's "always total".) Hidden at 0, "99+" above 99.
- **Chip counts** are per category (always), hidden at 0, capped at "99+", shown as a quiet number, never a red badge.
- **Mark all as read** (`useMarkAllRead`, sheet button): `idsInCategory(refs, category)` (all refs for `all`, including **expired** and unloaded pages, excluding future) → `markManyRead` → if any were newly marked, `toast.success("{n} marked as read", { action: Undo })`. **Undo** calls `unmarkMany(userId, newlyMarked)`, so it restores only what this action changed. The sheet closes afterwards (even when nothing changed, in which case no toast appears). The button is disabled at 0 unread with the reason "Nothing unread" / "Nothing unread in {Category}".
- ⚠️ Nuance: Undo un-reads exactly the ids that action marked, even if the user opened one of them after the action.

### 8.4 Dates

| Where                           | Function                                 | Output                                                                                            |
| ------------------------------- | ---------------------------------------- | ------------------------------------------------------------------------------------------------- |
| List row meta, stale banner     | `formatNoticeDate` (hand-rolled English) | "just now" (< 30 s), "N min ago", "N h ago", "N d ago" (< 7 days), then absolute ("Dec 18, 2026") |
| Detail meta, row a11y label     | `formatDate`                             | Absolute "Dec 27, 2026" (`Intl.DateTimeFormat`, plain-JS fallback)                                |
| Settings "Last successful sync" | `formatRelativeTime`                     | `Intl.RelativeTimeFormat` when present; on Hermes the same hand-rolled English strings            |

`Intl` formatters are built **lazily and memoised**; nothing calls `new Intl.*` at module top level.

### 8.5 Search and "Clear" ❌/🟡

There is **no search** and **no "Clear" action** in the app. Both were discussed and left out (CR-002 §7 names them future scope; README §4 lists search and "Clear" as proposals). 🟡 Not built.

---

## 9. Styling system

### 9.1 Tokens ✅ (`src/shared/theme/tokens.ts` → `tailwind.config.ts`)

`tokens.ts` is the single source of truth and the **only file allowed to contain colour literals** (lint). `tailwind.config.ts` maps it into the Tailwind theme; runtime code that cannot use `className` (icon colours, shadows, Reanimated, the Toaster) imports the raw values.

| Group       | Values                                                                                                                                                                                                                                                                                                                                 |
| ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Colours     | page `bg #F7F8F6`, `surface #FFFFFF`, `border #E2E7E3`, `text #202522`, `muted #626A66`, `primary #087C75`, `primaryPressed #075E59`, `danger #A93E35`, `dangerBadge #FADCD8`, service tint/edge/pill `#EDF6F5 / #D2E7E4 / #D9EDEA`, emergency tint/edge `#FFF0EE / #F3C7C1`, expired surface/label/text `#F2F0EC / #E5E0D8 / #625E57` |
| Type (pt)   | caption 12/16, meta 14/20, body 16/24, heading 20/26, title 28/34                                                                                                                                                                                                                                                                      |
| Weights     | regular 400, medium 500, semibold 600, bold 700                                                                                                                                                                                                                                                                                        |
| Spacing     | `touch` 44, `gutter` 20, `cardGap` 12, `cardPad` 16, `measure` 520                                                                                                                                                                                                                                                                     |
| Radii       | sm 6, md 10, `input` 12, `card` 14, `sheet` 24, full 9999                                                                                                                                                                                                                                                                              |
| Shadow      | one token, `shadows.card`: colour `text`, opacity 0.06, radius 6, offset (0, 1), elevation 1                                                                                                                                                                                                                                           |
| Motion (ms) | press 120 (scale 0.98), chip 180, read 200, entrance 240, stagger 40, shimmer 1400, rise 8 pt, ease-out bezier `[0.25, 1, 0.5, 1]`                                                                                                                                                                                                     |

### 9.2 Font rule ✅

The **platform system font** (SF Pro on iOS, Roboto on Android). **No `fontFamily` is set anywhere**; hierarchy comes from weights only. `tailwind.config.ts` disables the core `fontWeight` plugin and adds `font-normal/regular/medium/semibold/bold` utilities that set `fontWeight`. ♻️ This replaced Atkinson Hyperlegible (PR #8).

### 9.3 NativeWind and class rules

- `className` utilities (`bg-surface`, `text-muted`, `min-h-touch`, `rounded-card`, `px-gutter`, `mb-card-gap`, `p-card-pad`, `max-w-measure`, …) resolve to tokens. `AppText` only adds a default weight or colour when the caller's classes contain none, because two conflicting classes do not reliably override each other in NativeWind.
- `babel.config.js` uses `babel-preset-expo` with `jsxImportSource: 'nativewind'` plus `nativewind/babel`; `metro.config.js` wraps the config with `withNativeWind` (input `src/global.css`).
- **No-hex lint:** four selectors (hex literal, Tailwind arbitrary `[#…]`, `rgb()/hsl()` in strings, and in template strings) apply to `app/**` and `src/**`, excluding `tokens.ts` and tests.
- **Light only:** `app.json` sets `userInterfaceStyle: "light"` and the Toaster is pinned to `theme="light"`.

### 9.4 Reduce Motion handling ✅

Everything that animates consults `useReducedMotion()` from Reanimated:

| Element                     | Under Reduce Motion                                  |
| --------------------------- | ---------------------------------------------------- |
| `PressableScale`            | no scale (tone change via `active:` classes remains) |
| `FirstLoadEntrance`         | renders children directly                            |
| `useEasedProgress`          | jumps to the target (chips, read transition)         |
| `NoticeRow` read transition | no cross-fade (`easing` stays false)                 |
| `CategoryChips` count       | no `FadeIn`                                          |
| `Skeleton`                  | stays at full opacity (no pulse)                     |
| `NoticeImage`               | `transition={0}`                                     |
| `MoreActionsSheet`          | `animationConfigs` `{ duration: 0 }`                 |
| `<Toaster animation>`       | `{ enter: 'none', exit: 'none' }`                    |

---

## 10. Accessibility mechanisms

| Element                 | Mechanism                                                                                                                                                                                                                                                                                    | Where                                           |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| Notice row              | `role=button`; label e.g. "High priority, unread, Emergency: {title}, Dec 27, 2026, expired"; unread dot has label "Unread"                                                                                                                                                                  | `NoticeRow.tsx` (`noticeRowLabel`)              |
| Category chips          | container `role=tablist`; each chip `role=tab`, `accessibilityState.selected`, label "{Label}, {n} unread" when there is a count; 36 pt + `hitSlop` = 44 pt                                                                                                                                  | `CategoryChips.tsx`                             |
| Header icon buttons     | `role=button` with labels "More actions" and "Settings"; icons are hidden (`Icon`); 44 pt                                                                                                                                                                                                    | `HeaderButton.tsx`                              |
| Unread badge            | label "11 unread notices" / "1 unread notice"; the number is always visible                                                                                                                                                                                                                  | `UnreadBadge.tsx`                               |
| Bottom sheet            | announces "More actions" on open; `accessibilityViewIsModal`; title `role=header`; disabled button carries `accessibilityHint` with the reason; own `BackHandler` closes it; **focus returns to the ⋯ button** via `AccessibilityInfo.setAccessibilityFocus(findNodeHandle(ref))` on dismiss | `MoreActionsSheet.tsx`, `NoticesListScreen.tsx` |
| Live regions / alerts   | `role=alert` on `StaleBanner`, `ErrorState`, the load-more error row and login errors (login also keeps `accessibilityLiveRegion="polite"`: the alert role is for iOS, the live region for Android)                                                                                          | respective files                                |
| Loading                 | skeleton containers are one `progressbar` ("Loading notices", "Loading notice"); `Skeleton` itself is hidden; `Spinner` is a labelled progressbar                                                                                                                                            | `ListSkeleton`, `NoticeDetailScreen`, `Spinner` |
| Login                   | wordmark is one `header` element labelled "Melyn Community Notices"; inputs labelled "Phone number" and "6-digit verification code"; `textContentType` `telephoneNumber` / `oneTimeCode`                                                                                                     | `LoginScreen.tsx`                               |
| Settings                | each metric is one element "Label: value"; "Simulate failures" is a `switch` with `checked` state and a hint; the decorative native `Switch` is hidden on both platforms (`importantForAccessibility` is Android-only, `accessibilityElementsHidden` iOS-only)                               | `StatsScreen.tsx`                               |
| Detail                  | title `role=header`; image labelled with the notice title; failed image `role=image` "Image unavailable"                                                                                                                                                                                     | `NoticeDetailScreen.tsx`, `NoticeImage.tsx`     |
| Priority, read, expired | never colour alone: icon + label (badge, pill, Expired label), dot + bold weight                                                                                                                                                                                                             | see 8.2                                         |
| Touch targets           | `min-h-touch min-w-touch` (44 pt token) on buttons, header buttons, rows, inputs                                                                                                                                                                                                             | `tokens.ts` `spacing.touch`                     |
| Font scale              | no fixed heights on text; the title and badge cap scaling at **1.6×** (`maxFontSizeMultiplier`) because iOS accessibility sizes broke the title mid-word                                                                                                                                     | `ListHeader.tsx`, `UnreadBadge.tsx`             |

### 10.1 The toast accessibility path ✅

sonner-native's toast was silent and absent from the Android accessibility tree. Four fixes, each with a reason:

1. **Announcement** (`toast.ts`, `announce`): `AccessibilityInfo.announceForAccessibility("{message}. {Action} available")` on every toast (tested in `toast.test.ts`).
2. **Positioner height** (`app/_layout.tsx`, `positionerStyle: { height: 240 }`): the library's positioner is 0 pt tall because its children are absolutely positioned, and Android leaves views outside their parent's bounds out of the accessibility tree. Giving it real height puts the toast and its action back in the tree (`pointerEvents` stays `box-none`, so touches pass through). This was CR-FIX-1.
3. **Fade instead of slide** (`FADE_TOAST_ANIMATION`): a translate animation moved the toast visually without updating its accessibility bounds, so TalkBack's focus sat ~100 pt above the drawn Undo button (F-8). Opacity-only keeps the layout still.
4. **10 s with a screen reader** (`SCREEN_READER_ACTION_DURATION_MS`): an action toast stays 10 s when `AccessibilityInfo.isScreenReaderEnabled()` is true (kept in sync via `screenReaderChanged`). An explicit `duration` always wins.

---

## 11. Error handling and observability

### 11.1 Error taxonomy and where each is caught

| Error                    | Origin                                         | Caught in                                                      | User sees                                                     |
| ------------------------ | ---------------------------------------------- | -------------------------------------------------------------- | ------------------------------------------------------------- |
| `NetworkError`           | mock API (injected)                            | TanStack (`isError`), or `refresh()` `try/catch`               | skeleton → error screen / stale banner / toast / footer error |
| `NotFoundError`          | `getNotice`                                    | `NoticeDetailScreen` via `isApiError` + `kind === 'not-found'` | "This notice isn't available" + Back                          |
| `InvalidCursorError`     | `decodeCursor`                                 | TanStack error (a bug path; no UI branch of its own)           | as a load error                                               |
| `InvalidOtpError`        | `verifyOtp`                                    | `useLoginFlow.verifyCode`                                      | "That code is incorrect."                                     |
| Any other error in login | `requestOtp`, `verifyOtp`, `digestStringAsync` | `useLoginFlow` catches all three actions                       | "Something went wrong. Please try again." (no PII logged)     |
| Render error             | any component                                  | Expo Router `ErrorBoundary` export → `ErrorFallback`           | "Something went wrong" + Try again (`retry`)                  |

There is no Sentry (dropped at planning; README lists it under "before shipping").

### 11.2 Logger ✅ (`src/shared/logger/logger.ts`)

- Levels `debug | info | warn | error`. Minimum level: **`debug` in `__DEV__`, `warn` in production, silent under Jest** (`JEST_WORKER_ID`).
- Fields go through `redact()`, which masks the keys `phone`, `otp`, `code`, `e164` at any depth, handles cycles, and never mutates the input. It is a backstop: callers must not pass PII anyway.
- `initApiLogging()` (idempotent, called from `_layout`) subscribes to `apiEvents`: failures log at `warn`, successes at `debug`, as `api.call` with `{ op, durationMs, outcome, errorKind?, category?, hasCursor? }`.
- Other logs: `auth.signIn` / `auth.signOut` (`info`), login failures (`error`, error class name only), the error boundary (`error`, name + message).

### 11.3 Metrics pipeline ✅

```text
noticesApi call → withInstrumentation → apiEvents.emit(ApiEvent)
                                         ├─ logger (initApiLogging)
                                         └─ useMetricsStore.record (startMetricsCollection)  → Settings screen
```

`Emitter` (`shared/events/emitter.ts`) is synchronous and isolates listeners: a throwing subscriber cannot break the others or the caller. Metrics are session-local and in memory; they reset on restart or with **Reset metrics**.

---

## 12. Persistence and config

### 12.1 Storage keys

| Key                | Backend                               | Shape                                                                                                                                  | Owner                 |
| ------------------ | ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | --------------------- |
| `melyn.session.v1` | **SecureStore** (Keychain / Keystore) | zustand persist payload of `{ session: { userId, phoneLast4, signedInAt } \| null }`                                                   | `useSessionStore`     |
| `melyn.read.v1`    | AsyncStorage                          | `{ byUser: { [userId]: { [noticeId]: readAtMs } } }`                                                                                   | `useReadStore`        |
| `melyn.dev.v1`     | AsyncStorage                          | `{ failuresEnabled }`                                                                                                                  | `useDevSettingsStore` |
| `melyn.query.v1`   | AsyncStorage                          | dehydrated TanStack cache (`notices`, `notice`, `notice-refs` queries that have data), with `buster` `v1-schema1` and a 7-day `maxAge` | persister             |

Not persisted: metrics, feed health, login state, the phone number. The keys are declared in `src/shared/storage/keys.ts` (`STORAGE_KEYS`). SecureStore keys must be alphanumeric plus `.`, `-`, `_`; these comply.

### 12.2 Environment and app config

| Item                                | Value                                                                                                                                                                                                                                                                                                                                                                                 | Where                                      |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| `EXPO_PUBLIC_MOCK_FAILURES_ENABLED` | sets the initial value of `failuresEnabled`. Unset or empty → **true**; `true` or `1` → true; any other value → false. The Settings switch overrides it at runtime and is persisted                                                                                                                                                                                                   | `src/shared/config/env.ts`, `.env.example` |
| `app.json`                          | name "Melyn Community Notices", slug `melyn-community-notices`, version `1.0.0`, portrait, scheme `melyn`, `userInterfaceStyle: light`, `ios.supportsTablet: false`, `android.predictiveBackGestureEnabled: false`, `experiments.typedRoutes: true`, `experiments.reactCompiler: true`, splash background `#F7F8F6`, plugins `expo-router`, `expo-splash-screen`, `expo-secure-store` | `app.json`                                 |
| App ids                             | `ios.bundleIdentifier` = `android.package` = `ca.melyn.notices` (placeholders, committed so native builds do not dirty `app.json`)                                                                                                                                                                                                                                                    | `app.json`                                 |
| Native folders                      | `ios/` and `android/` are generated locally by `expo run:*` and gitignored                                                                                                                                                                                                                                                                                                            | `.gitignore`                               |

`app.json` uses a hex for the Android adaptive-icon background (`#E6F4FE`) and the splash; these are config, not app code, so the lint rule does not apply.

---

## 13. Tooling and quality gates

### 13.1 Scripts (`package.json`)

| Script                                  | Runs                                                                                     |
| --------------------------------------- | ---------------------------------------------------------------------------------------- |
| `npm start` / `android` / `ios`         | `expo start` (Expo Go), optionally opening a platform                                    |
| `npm run android:native` / `ios:native` | `expo run:*`: a dev build with no Expo Go (native folders generated locally, gitignored) |
| `npm run typecheck`                     | `tsc --noEmit`                                                                           |
| `npm run lint`                          | `eslint .`                                                                               |
| `npm test`                              | `jest`                                                                                   |
| `npm run check`                         | `typecheck && lint && test -- --ci` (the gate)                                           |
| `npm run format`                        | `prettier --write .`                                                                     |
| `prepare`                               | `husky` (installs the git hooks on `npm install`)                                        |

### 13.2 TypeScript, ESLint, Prettier

- **TypeScript** (`tsconfig.json`): extends `expo/tsconfig.base`, `strict: true`, `noUncheckedIndexedAccess: true`, alias `@/*` → `./src/*`. Typed routes are on (`app.json`).
- **ESLint** (`eslint.config.js`, flat config): `eslint-config-expo/flat` + `eslint-config-prettier`, run with `--max-warnings=0` in the hook. Custom rules:

| Rule block                         | What it blocks                                                    | Added for    |
| ---------------------------------- | ----------------------------------------------------------------- | ------------ |
| `no-restricted-imports` (global)   | importing `notices.json` anywhere except `mockNoticesApi.ts`      | layer rule 1 |
| `no-restricted-imports` (UI globs) | importing `**/api` or `@/features/*/api` from UI, plus the JSON   | layer rule 2 |
| `no-restricted-syntax` (stores)    | a `create(...)` store not bound to a `use…` name                  | blocker B-1  |
| `no-restricted-syntax` (colours)   | hex, `[#…]`, `rgb()/hsl()` literals outside `tokens.ts` and tests | CR-001 §7.2  |

`dist`, `.expo`, `node_modules`, `coverage` and `.claude/*` (vendored design skills, not app code) are ignored.

- **Prettier** (`.prettierrc.js`): single quotes, semicolons, `printWidth` 100, `trailingComma: 'all'`, and `prettier-plugin-tailwindcss` (sorts class names). `.prettierignore` covers `node_modules`, `.expo`, `dist`, `coverage`, `package-lock.json`, `.claude`.

### 13.3 Git hooks (Husky v9 + lint-staged) ✅

| Hook         | Runs                                                        |
| ------------ | ----------------------------------------------------------- |
| `pre-commit` | `npx lint-staged`, then `npm run typecheck` (whole project) |
| `pre-push`   | `npm run check` (typecheck + lint + all tests)              |

`lint-staged` for `*.{ts,tsx}`: `eslint --max-warnings=0 --no-warn-ignored --fix`, `prettier --write`, `jest --bail --findRelatedTests --passWithNoTests`. For `*.{js,cjs,mjs}`: ESLint + Prettier. For `*.{json,css}`: Prettier. **Never use `--no-verify`.** There is **no CI**, so the hooks are the only gate and a contributor who skips them skips every check.

### 13.4 Jest setup ✅

`jest.config.js`: preset `jest-expo`, `setupFiles: ['<rootDir>/jest.setup.ts']`, `moduleNameMapper` for `@/`, and a `transformIgnorePatterns` allow-list so these ES-module packages are transpiled (`react-native`, `expo*`, `react-navigation`, `react-native-svg`, `nativewind`, `react-native-css-interop`, `react-native-reanimated`, `react-native-worklets`, `sonner-native`, `@shopify/flash-list`, `@tanstack/*`, …).

`jest.setup.ts` installs global mocks:

| Mock                                                   | What it is                                                                                                                                                                                          | What it leaves **untested**                                   |
| ------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| `@react-native-async-storage/async-storage`            | the library's official Jest mock                                                                                                                                                                    | real persistence across an app restart                        |
| `expo-secure-store`                                    | an in-memory `Map` behind `getItemAsync / setItemAsync / deleteItemAsync`                                                                                                                           | Keychain / Keystore behaviour                                 |
| `react-native-reanimated` → `jest.reanimated-mock.tsx` | animated components render as plain views, animations resolve to their end value, `Easing` and layout-animation builders are no-ops, and `globalThis.__reduceMotion = true` simulates Reduce Motion | real animation timing, entrance/read transitions, the shimmer |
| `@gorhom/bottom-sheet` → `jest.bottom-sheet-mock.tsx`  | a stand-in whose modal renders only after `present()` and calls `onDismiss` on `dismiss()`                                                                                                          | swipe-to-close, backdrop taps, real snap behaviour            |
| `react-native-safe-area-context`                       | the library's stub with zero insets                                                                                                                                                                 | real insets                                                   |

Individual tests also mock `@/features/notices/api` (fake API), `@/shared/ui/toast`, `expo-router`, `expo-crypto`, and **`@shopify/flash-list`** in `NoticesListScreen.test.tsx`, so list virtualization is not exercised by any test.

### 13.5 React Compiler implications ✅ (`experiments.reactCompiler: true`)

1. **Anything that calls a hook must be named `use…`.** The compiler memoises calls it does not recognise as hooks. A store created as `const sessionStore = create(...)` got cached and broke updates: a launch crash (B-1). Hence the lint rule and the `use…` store names. Outside React use `useXStore.getState()`.
2. **Jest does not run the compiler**, so tests cannot catch this class of bug. Lint is the guard.
3. Reanimated shared values are written with `.set()` / `.get()` rather than `.value =`, to satisfy the compiler's immutability lint (`PressableScale`, `useEasedProgress`, `Skeleton`).
4. Manual `useMemo` is still used where a value is passed to a hook dependency (`flattenPages`, `computeUnreadCounts`), but most component code relies on the compiler for memoisation.

---

## 14. Testing map

192 tests in 28 suites. Tests inject `now = 2026-12-31T00:00:00Z`, a deterministic `random` and an instant `sleep`.

| Test file (under `src/`)                                                | Tests | What it covers                                                                                                                                                                                                                                                     |
| ----------------------------------------------------------------------- | ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `features/notices/api/__tests__/mockNoticesApi.test.ts`                 | 14    | Paging through all 44 with no repeats; page size; category totals 14/12/11/7; active-before-expired; the `ntc_0004`/`ntc_0019` tie; pinned `asOf`; failure injection on/off/disabled; refs never fail; bad cursor; `getNotice` NotFound for unknown and future ids |
| `features/notices/api/__tests__/cursor.test.ts`                         | 5     | Round trip, opacity, garbage, wrong JSON, wrong version                                                                                                                                                                                                            |
| `features/notices/api/__tests__/mapper.test.ts`                         | 5     | snake → camel, `null` expiry, expired vs active vs `asOf`, empty body                                                                                                                                                                                              |
| `features/notices/state/__tests__/readStore.test.ts`                    | 5     | mark, `markManyRead` returns only new ids, `unmarkMany`, per-user isolation                                                                                                                                                                                        |
| `features/notices/state/__tests__/findCachedNotice.test.ts`             | 3     | hit, miss, and the non-infinite cache shape (B-4)                                                                                                                                                                                                                  |
| `shared/query/__tests__/persister.test.ts`                              | 5     | persists queries with data (even after a failed refetch, B-2); drops no-data and non-notices queries                                                                                                                                                               |
| `features/notices/list/hooks/__tests__/useNoticesFeed.test.tsx`         | 9     | paging, dedupe, stale transitions, refresh failure + Retry toast, load-more failure (no banner), persisted feed going stale                                                                                                                                        |
| `features/notices/list/hooks/__tests__/useMarkAllRead.test.tsx`         | 4     | per-category counts, mark-all scope incl. unloaded pages, Undo restores only what changed, no toast at 0                                                                                                                                                           |
| `features/notices/list/lib/__tests__/staleRule.test.ts`                 | 5     | the stale formula incl. `dataUpdatedAt`                                                                                                                                                                                                                            |
| `features/notices/list/lib/__tests__/unread.test.ts`                    | 8     | grouping, subtracting read, `formatBadgeCount` (0 / 1 / 99 / 100 / 250), `idsInCategory`                                                                                                                                                                           |
| `features/notices/list/lib/__tests__/formatUpdatedAt.test.ts`           | 2     | format + fallback                                                                                                                                                                                                                                                  |
| `features/notices/list/components/__tests__/NoticesListScreen.test.tsx` | 9     | skeleton → rows, open by id, empty states + Show all, initial error, load-more error, stale banner copy, badge follows filter, sheet mark-all                                                                                                                      |
| `features/notices/list/components/__tests__/NoticeRow.test.tsx`         | 29    | labels, tags, clamp, dot rules, the tint precedence matrix, category labels, priority badge per category                                                                                                                                                           |
| `features/notices/list/components/__tests__/CategoryChips.test.tsx`     | 3     | tab roles and labels, quiet count (99+), `onSelect`                                                                                                                                                                                                                |
| `features/notices/list/components/__tests__/MoreActionsSheet.test.tsx`  | 5     | reason text, present + announce, enabled/disabled, Android back                                                                                                                                                                                                    |
| `features/notices/list/components/__tests__/UnreadBadge.test.tsx`       | 4     | label, singular, 99+, hidden at 0                                                                                                                                                                                                                                  |
| `features/notices/detail/__tests__/NoticeDetailScreen.test.tsx`         | 10    | skeleton, loaded + marks read, Expired tag, empty body, NotFound + Back, cold-link Back, network error, image box + fallback, shimmer on/off                                                                                                                       |
| `features/auth/api/__tests__/phone.test.ts`                             | 15    | digits, NANP rules, E.164, last 4, mask, leading `1`                                                                                                                                                                                                               |
| `features/auth/api/__tests__/mockAuth.test.ts`                          | 4     | resend time, session, no phone in session, wrong code                                                                                                                                                                                                              |
| `features/auth/api/__tests__/userId.test.ts`                            | 4     | deterministic, differs by phone, salted SHA-256 contract, phone-free                                                                                                                                                                                               |
| `features/auth/hooks/__tests__/useLoginFlow.test.ts`                    | 6     | errors shown in the right field and never rejected, no PII logged, 10-digit cap, pasted `+1`, short number                                                                                                                                                         |
| `features/stats/__tests__/metricsStore.test.ts`                         | 6     | aggregation, `lastSuccessAt`, reset, idempotent start / unsubscribe                                                                                                                                                                                                |
| `features/stats/__tests__/StatsScreen.test.tsx`                         | 5     | Log out last and only signs out, live metrics + reset, failure switch, long-press throws, `ErrorFallback` retry                                                                                                                                                    |
| `shared/logger/__tests__/redact.test.ts`                                | 4     | masking at depth, primitives, no mutation, cycles                                                                                                                                                                                                                  |
| `shared/ui/__tests__/HeaderActions.test.tsx`                            | 2     | ⋯ then ⚙ with labels, and navigation                                                                                                                                                                                                                               |
| `shared/ui/__tests__/PriorityBadge.test.tsx`                            | 8     | badge tone per category and expired                                                                                                                                                                                                                                |
| `shared/ui/__tests__/toast.test.ts`                                     | 4     | announcement text, 10 s with a screen reader, explicit duration wins                                                                                                                                                                                               |
| `shared/utils/__tests__/formatDate.test.ts`                             | 9     | absolute, lazy + fallback, relative with and without `Intl`, 7-day switch, future dates                                                                                                                                                                            |

`features/notices/list/testing/fakeNoticesApi.tsx` is a shared test helper (a fake `NoticesApi` with `failMode`, providers, `makeNotices`), not a test.

**Not covered** (see README section 3): end-to-end flows on a device (login → read → relaunch → still read); real gestures and animation (Reanimated and the sheet are mocked); FlashList virtualization; the real Toaster and toast accessibility tree (verified by hand with TalkBack on one Android emulator); VoiceOver; the hydration gate and provider wiring in `app/_layout.tsx`; persistence actually surviving a restart; visual regression; performance on low-end devices; iOS taps (only launch and render were checked). There are no coverage thresholds and no CI.

---

## 15. Sequence and state diagrams

### 15.1 App launch and hydration

```mermaid
sequenceDiagram
  participant OS
  participant Layout as app/_layout.tsx
  participant Stores as persisted stores
  participant Cache as PersistQueryClientProvider
  participant Splash
  OS->>Layout: start
  Layout->>Splash: preventAutoHideAsync
  Layout->>Layout: initApiLogging and startMetricsCollection
  Stores-->>Layout: session hydrated (SecureStore)
  Stores-->>Layout: read state hydrated (AsyncStorage)
  Stores-->>Layout: dev settings hydrated (AsyncStorage)
  Cache-->>Layout: query cache restored (isRestoring false)
  Layout->>Splash: hideAsync when all four are ready
  Layout->>Layout: render Stack.Protected by session
```

### 15.2 List first load and paging

```mermaid
sequenceDiagram
  participant S as NoticesListScreen
  participant F as useNoticesFeed
  participant A as noticesApi
  S->>F: category all
  F->>A: listNotices all, cursor null
  A-->>F: items 1 to 10, nextCursor, total 44
  F-->>S: items, hasNextPage
  S->>S: FlashList onEndReached
  S->>F: loadMore
  F->>A: listNotices all, cursor
  A-->>F: items 11 to 20 (same asOf)
  F-->>S: flattened, de-duplicated items
  Note over F,S: the last page has nextCursor null so the footer says You're all caught up
```

### 15.3 Pull-to-refresh failure → stale banner → recovery

```mermaid
sequenceDiagram
  participant U as User
  participant S as NoticesListScreen
  participant F as useNoticesFeed
  participant H as feedHealthStore
  participant A as noticesApi
  U->>S: pull to refresh
  S->>F: refresh
  F->>A: listNotices cursor null
  A-->>F: NetworkError
  F->>H: recordFailure
  F-->>S: toast Couldn't refresh with Retry, list kept
  S->>S: isStale true, StaleBanner shown
  U->>S: tap Retry
  S->>F: refresh
  F->>A: listNotices cursor null
  A-->>F: page 1
  F->>F: setQueryData pages page 1 only
  F->>H: recordSuccess
  S->>S: isStale false, banner cleared
```

### 15.4 Open a notice → read state → back

```mermaid
sequenceDiagram
  participant L as List row
  participant R as router
  participant D as NoticeDetailScreen
  participant N as useNotice
  participant RS as useReadStore
  L->>R: push notice/id
  R->>D: mount
  D->>N: useNotice userId, id
  N->>N: seed from findCachedNotice (no request if fresh)
  N-->>D: notice
  D->>RS: markRead userId, id (effect)
  RS-->>L: useIsRead(id) becomes true (list is covered, holdReadStyle)
  D->>R: back
  L->>L: list focused, dot fades and title eases
```

### 15.5 Mark all as read → Undo

```mermaid
sequenceDiagram
  participant U as User
  participant Sh as MoreActionsSheet
  participant M as useMarkAllRead
  participant RS as useReadStore
  participant T as toast
  U->>Sh: tap the three dots
  U->>Sh: tap Mark all as read
  Sh->>M: markAllRead
  M->>RS: markManyRead(userId, ids in category)
  RS-->>M: newlyMarked
  M->>T: success "n marked as read" with Undo
  Sh->>Sh: dismiss, focus returns to the three dots
  U->>T: tap Undo
  T->>RS: unmarkMany(userId, newlyMarked)
  RS-->>U: counts and rows restored
```

### 15.6 Login (phone → OTP → session) and logout

```mermaid
sequenceDiagram
  participant U as User
  participant L as LoginScreen and useLoginFlow
  participant MA as mockAuth
  participant SS as useSessionStore
  participant G as Stack.Protected
  U->>L: type phone, tap Send code
  L->>MA: requestOtp(E.164) about 600 ms
  MA-->>L: resendAvailableAt now plus 30 s
  L->>L: step otp, cooldown counting down
  U->>L: type 123456, tap Verify
  L->>MA: verifyOtp(E.164, code)
  MA-->>L: Session userId, phoneLast4, signedInAt
  L->>SS: signIn(session)
  SS-->>G: session not null
  G->>G: show the list
  U->>SS: Settings then Log out, signOut
  SS-->>G: session null
  G->>G: show Login (read state and cache kept)
```

### 15.7 Toast accessibility path

```mermaid
sequenceDiagram
  participant C as caller (useMarkAllRead or refresh)
  participant T as toast.ts
  participant AI as AccessibilityInfo
  participant SN as sonner-native
  participant TB as TalkBack or VoiceOver
  C->>T: toast.success(message, action Undo)
  T->>AI: announceForAccessibility "message. Undo available"
  AI-->>TB: spoken
  T->>SN: show toast (duration 10 s if a screen reader is on)
  SN->>SN: positioner height 240 keeps the toast in the Android accessibility tree
  SN->>SN: fade in, no slide, so bounds match the drawn Undo
  TB->>SN: focus and activate Undo
```

### 15.8 Login state diagram

```mermaid
stateDiagram-v2
  [*] --> Phone
  Phone --> Phone: invalid number shows inline error
  Phone --> Sending: Send code with a valid number
  Sending --> Otp: code requested and cooldown starts
  Sending --> Phone: unexpected error shown under the phone field
  Otp --> Verifying: Verify with 6 digits
  Otp --> Otp: fewer than 6 digits shows an error
  Otp --> Resending: Resend after the cooldown
  Resending --> Otp: new cooldown starts
  Verifying --> SignedIn: correct code
  Verifying --> Otp: wrong code clears the field
  Otp --> Phone: Change number
  SignedIn --> [*]
```

### 15.9 Stale rule state diagram (per feed)

```mermaid
stateDiagram-v2
  [*] --> NoData
  NoData --> Fresh: first page succeeds
  NoData --> InitialError: first load fails
  InitialError --> Fresh: retry succeeds
  Fresh --> Stale: refetch or refresh fails
  Stale --> Fresh: any request succeeds
  Fresh --> Fresh: load-more fails (footer error only)
  Stale --> Stale: another failure
```

A restored feed starts in **Fresh** (its `dataUpdatedAt` counts as a success), and goes **Stale** if its launch refetch fails.

---

## 16. Performance and reliability notes

- **Virtualization:** the list is a **FlashList v2** (recycling, no size estimates on the New Architecture). Rows are keyed by `id` (`keyExtractor`).
- **Memoised rows, per-row selectors:** `NoticeRow` is wrapped in `memo` and reads only its own read flag (`useIsRead(id)`), so marking a notice read re-renders one row, not the list. The React Compiler memoises the rest.
- **Derived data:** `flattenPages` and `computeUnreadCounts` run in `useMemo`. The counts derive from the refs list (44 small objects), not from rendered rows.
- **Animations** are limited: the entrance plays for the first 6 rows only, never on pagination or refresh.
- **What runs on mount of the list:** the feed query (`listNotices`, 400–900 ms), the refs query (`listNoticeRefs`, also delayed), the 1.2 s entrance timer; at app start `initApiLogging`, `startMetricsCollection`, the persisted-cache restore and the splash gate.
- **Mock cost:** every mock call rebuilds and re-sorts the 44 visible notices. That is cheap here, but a real API would not do it.
- **Reliability:** every async path lands in a visible state (skeleton, error screen, stale banner, toast, footer error, inline login error), login actions never reject, and render errors hit the error boundary. The persisted cache means a restart with no network still shows the last feed.

---

## 17. Security and privacy

| Data                  | Where                                                   | Protection                                                                                       |
| --------------------- | ------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| **Full phone number** | Login hook memory only                                  | **Never stored, logged, put in a query key or a storage key.** The hook holds the masked string. |
| **OTP**               | Login hook memory only                                  | Never stored or logged (`redact` also masks `otp` / `code`)                                      |
| `userId`              | SecureStore (session), plus query keys and the read map | **Hashed:** SHA-256 of `'melyn-mock-v1:' + E.164`, hex (`deriveUserId`)                          |
| `phoneLast4`          | SecureStore (session)                                   | Last 4 digits, for a hint only                                                                   |
| Read state            | AsyncStorage                                            | `userId → noticeId → readAtMs`. **Unencrypted.** No PII besides the hashed id.                   |
| Notices cache         | AsyncStorage                                            | Public notice content, keyed by `userId`. Unencrypted.                                           |
| Metrics, feed health  | Memory                                                  | Not persisted                                                                                    |

**Known limits** (also in the README):

- **Hashed-id brute force.** A salted SHA-256 of a 10-digit NANP number has a small input space, and the salt is in the source. Anyone who sees a `userId` can recover the phone number by brute force. It is therefore only an **on-device key**; a real backend would issue opaque ids.
- **Mock OTP.** The code is fixed (`123456`) and the hint is always visible, so anyone can sign in as anyone. There is no rate limiting or lockout.
- **AsyncStorage is not encrypted**, and the `userId` appears in the keys and values of the read map and cache.
- **The failure-injection switch** is a developer affordance that must not ship enabled.
- **Logs:** `redact` is a backstop for the keys `phone`, `otp`, `code`, `e164`; the real rule is "never pass PII to the logger". Login logs the error class name only.
- **No crash reporting, no network security work** (no backend), and no dependency audit in CI.

---

## 18. Known limitations and failure modes

| #   | Limitation                                                                                                                                                                                                                                                                | Where / why                                                   |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| 1   | **Expiry is evaluated at fetch time** (`asOf`), not when the row is shown. A notice that expires while the app is open, or that sits in the persisted cache, keeps its old `isExpired` until the next fetch. 🟡 Deriving it at display time is a README proposal.         | `mapper.ts` (`toNotice`), persisted `Notice.isExpired`        |
| 2   | **The documented counts depend on the clock.** 45 / 44 / 15 hold at the test clock `2026-12-31T00:00:00Z`. On the device clock the expired count grows (for example 17 on 2027-01-02), and `ntc_0020` becomes visible on 2027-03-03 (45 visible). Tests inject the clock. | `notices.json`, `api/index.ts` (`now: () => new Date()`)      |
| 3   | **No CI.** The Husky hooks run on the contributor's machine only.                                                                                                                                                                                                         | `.husky/`, no workflow files                                  |
| 4   | **iOS taps were never driven** (only launch and render on the iPhone 17 simulator). Android was tap-tested on a Pixel_10 emulator. VoiceOver was never tested; TalkBack only by hand.                                                                                     | README section 3                                              |
| 5   | **Expo Go's floating dev button** can overlap the gear, Undo or Log out in screenshots and demos. It is Expo Go only and does not exist in a real build.                                                                                                                  | README screenshots note                                       |
| 6   | **Store Expo Go moves to SDK 59 in early January 2027** and will then reject this SDK 58 app. Fallbacks: the SDK 58 Expo Go from expo.dev/go, or a dev build (`npm run *:native`).                                                                                        | README "If the store Expo Go is newer than SDK 58" (risk R-1) |
| 7   | **Hermes lacks `Intl.RelativeTimeFormat`.** Hence lazy formatters and hand-rolled English strings (blocker B-5).                                                                                                                                                          | `shared/utils/formatDate.ts`                                  |
| 8   | **Undo un-reads exactly the ids the action marked**, even if one was opened afterwards.                                                                                                                                                                                   | `useMarkAllRead.ts`                                           |
| 9   | **Feed health is in memory**, so a restart forgets past failures; staleness is then recomputed from the next refetch.                                                                                                                                                     | `feedHealthStore.ts`                                          |
| 10  | **The toast can cover the header for a few seconds** while it is visible.                                                                                                                                                                                                 | toast layout                                                  |
| 11  | **Card edges are faint** (about 1.2:1 against the page). Cards still separate through the pill, label and dot, and meaning never depends on the edge.                                                                                                                     | `tokens.ts` border                                            |
| 12  | **Deep link while signed out** is untested; the guard keeps the user on Login.                                                                                                                                                                                            | `Stack.Protected`                                             |
| 13  | **The comment in `NoticeImage.tsx` says "corners at 16"**, but the code uses `rounded-card`, which is 14. The code is right.                                                                                                                                              | `NoticeImage.tsx` vs `radius.card`                            |
| 14  | **The `'anonymous'` user key** is used only by disabled queries (no user), so nothing is cached under it.                                                                                                                                                                 | `useNoticesFeed.ts`, `useNoticeRefs.ts`                       |

**Failure modes and what you see**

| Failure                                | Result                                                         |
| -------------------------------------- | -------------------------------------------------------------- |
| First load fails, no cache             | Full-screen "Couldn't load notices" + Try again                |
| Load fails, cache exists               | List from cache + stale banner + Retry                         |
| Refresh fails                          | List kept, toast + Retry, stale banner                         |
| Load more fails                        | Items kept, footer "Couldn't load more" + Retry, **no** banner |
| Detail by id fails, cached copy exists | Cached copy stays (no error flash)                             |
| Detail by id fails, no copy            | "Couldn't load this notice" + Try again                        |
| Unknown or future-dated id             | "This notice isn't available" + Back                           |
| Image fails                            | "Image unavailable" in the reserved box, no retry loop         |
| Render error                           | Error fallback screen + Try again                              |
| Login service error                    | Generic inline message, no crash, no PII logged                |

---

## 19. Extension guide

### 19.1 Swap the mock for a real API

1. Write `createHttpNoticesApi(): NoticesApi` next to `mockNoticesApi.ts`. Map server JSON through a DTO and `toNotice`, and throw `NetworkError`, `NotFoundError`, `InvalidCursorError` so the UI's `kind` branches keep working.
2. In `src/features/notices/api/index.ts` replace the `createMockNoticesApi({...})` argument with `createHttpNoticesApi()`. **Keep `withInstrumentation`**, so the logger and Settings metrics keep working.
3. The server must supply: keyset paging with an opaque cursor, a per-category `total`, and a **refs endpoint** (`listNoticeRefs`) for badges and mark-all.
4. Decide where `isExpired` comes from (server or derived at display). If the persisted shape changes, **bump `QUERY_CACHE_BUSTER`** in `keys.ts`.
5. Remove or hide the failure switch (`useDevSettingsStore`, the Settings row), the always-visible "MOCK: use code 123456" hint, and replace `mockAuth.ts` with real OTP calls. Real ids should be server-issued, not the hashed phone.

### 19.2 Add a category

1. `model/types.ts`: add it to the `Category` union. TypeScript then points at every place that must handle it.
2. `model/categories.ts`: add to `CATEGORY_FILTER_ORDER`, `CATEGORY_ORDER` and `CATEGORY_LABELS`.
3. `list/components/CategoryPill.tsx`: add an entry to `CATEGORY_PILL` (icon, container, text, icon colour). It is a `Record<Category, …>`, so the compiler forces it.
4. `list/lib/unread.ts`: add the key to `ZERO_UNREAD` (a `Record<CategoryFilter, number>`).
5. If it needs its own tint or priority rule: `cardStateClass` in `NoticeRow.tsx` and `PriorityBadge.tsx`; new colours go in `tokens.ts` and `tailwind.config.ts` first.
6. Add a record to the data and update the per-category totals in `mockNoticesApi.test.ts`.

### 19.3 Add a notice field

`api/dto.ts` (snake_case) → `model/types.ts` (camelCase) → `api/mapper.ts` → the UI → fixtures (`makeNotices`) and `mapper.test.ts`. The persisted cache holds `Notice` objects, so **bump `QUERY_CACHE_BUSTER`** or old caches will lack the field.

### 19.4 Add a screen

Create the screen under a feature's `screens/` (or `XScreen.tsx`), re-export it from a thin file in `app/`, register a `<Stack.Screen>` inside the right `Stack.Protected` group in `RootNavigator`, get data through a hook (never import `api/`), and add a test.

### 19.5 Add a store

Name it `useXStore`. If it persists, add a versioned key to `STORAGE_KEYS`, use `persist` with `partialize`, give it a `hydrated` flag set in `onRehydrateStorage`, and **add that flag to the `ready` expression in `RootNavigator`** so the splash waits for it. Call it outside React with `.getState()`.

### 19.6 Change a rule

Find the rule in section 8 (it names the file and symbol), edit it, update the test named in the cookbook below or in section 14, and run `npm run check`.

---

## 20. Live-change cookbook

Each entry: **what to edit** → **the edit** → **test to update** → **verify**. Run `npm test -- <pattern>` for a quick check, then `npm run check` before committing (the hooks will run it anyway).

| #   | Change                                                                 | File and symbol                                                                                                                                                                                                                                         | The edit                                                                                                                        | Test to update                                                                                                                                                                                                                   | Verify                                                                 |
| --- | ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| 1   | **Page size** 10 → 5                                                   | `src/features/notices/api/index.ts`, `pageSize`                                                                                                                                                                                                         | `pageSize: 5`                                                                                                                   | The tests build their own API (`makeApi` in `mockNoticesApi.test.ts` sets `pageSize: 10`), so **nothing fails**. To keep the tests describing the app, change `makeApi` and "respects the page size of 10" (`toHaveLength(10)`). | `npm test -- mockNoticesApi`; run the app and scroll (5 rows per page) |
| 2   | **Failure rate** ~1 in 5 → 1 in 2                                      | `api/index.ts`, `failureRate`                                                                                                                                                                                                                           | `failureRate: 0.5`                                                                                                              | Tests inject their own rate; none breaks. Update the Settings hint text in `StatsScreen.tsx` ("About 1 in 5", "~1 in 5") so the copy stays true.                                                                                 | `npm test -- mockNoticesApi`; toggle Simulate failures in Settings     |
| 3   | **Delay range**                                                        | `api/index.ts`, `delayMs`                                                                                                                                                                                                                               | `delayMs: [100, 300]`                                                                                                           | none (tests use an instant `sleep`)                                                                                                                                                                                              | reload the app                                                         |
| 4   | **Stale banner copy**                                                  | `list/components/StaleBanner.tsx`, the template string                                                                                                                                                                                                  | change the words, keep `${formatNoticeDate(lastUpdatedAt)}`                                                                     | `NoticesListScreen.test.tsx` ("shows the stale banner … with the exact copy", regex `^Showing saved notices · Updated .+\. May be out of date\.$`)                                                                               | `npm test -- NoticesListScreen`                                        |
| 5   | **Hide expired notices**                                               | `mockNoticesApi.ts`, `sortedVisible`                                                                                                                                                                                                                    | add `.filter((n) => !n.isExpired)` between `.map(...)` and `.sort(...)`. Refs use the same function, so badges stay consistent. | `mockNoticesApi.test.ts`: the 44 total, per-category totals 14/12/11/7, "sorts active notices before expired ones". `getNotice` still returns an expired id (deep link) unless you also filter there.                            | `npm test -- mockNoticesApi`; the list ends after the active notices   |
| 6   | **Change the expired sort** (e.g. pure newest-first, no expired group) | `mockNoticesApi.ts`, `compareNotices`                                                                                                                                                                                                                   | delete the two `group` lines so only `publishedAt` desc then `id` remain                                                        | "sorts active notices before expired ones" and the tie test; the cursor keeps `g` harmlessly                                                                                                                                     | `npm test -- mockNoticesApi`                                           |
| 7   | **Reverse the order** inside each group (oldest first)                 | `compareNotices`                                                                                                                                                                                                                                        | swap `? 1 : -1` on the `publishedAt` line to `? -1 : 1`                                                                         | the ordering tests in `mockNoticesApi.test.ts` (tie order changes too)                                                                                                                                                           | `npm test -- mockNoticesApi`                                           |
| 8   | **Add or rename a category chip**                                      | `model/categories.ts` (`CATEGORY_LABELS`, `CATEGORY_FILTER_ORDER`)                                                                                                                                                                                      | for a rename: change the label. For a new category see 19.2.                                                                    | `CategoryChips.test.tsx`, `NoticesListScreen.test.tsx` use labels like "Emergency"                                                                                                                                               | `npm test -- CategoryChips`                                            |
| 9   | **Unread badge cap** 99+ → 999+                                        | `list/lib/unread.ts`, `BADGE_CAP`                                                                                                                                                                                                                       | `const BADGE_CAP = 999` (the `"99+"` string is built from it)                                                                   | `unread.test.ts` (100 → "99+", 250), `UnreadBadge.test.tsx`, `CategoryChips.test.tsx` ("99+")                                                                                                                                    | `npm test -- unread`                                                   |
| 10  | **Cache max age** 7 days → 1 day                                       | `shared/query/queryClient.ts`, `SEVEN_DAYS_MS`                                                                                                                                                                                                          | `24 * 60 * 60 * 1000` (it feeds both `gcTime` and the persister `maxAge`; consider renaming the constant)                       | no test asserts it                                                                                                                                                                                                               | `npm run check`; the persister test still passes                       |
| 11  | **Change the OTP**                                                     | `features/auth/api/mockAuth.ts`, `MOCK_OTP` **and** the hint string in `features/auth/screens/LoginScreen.tsx` ("MOCK: use code 123456")                                                                                                                | set both                                                                                                                        | `mockAuth.test.ts` imports `MOCK_OTP`, so it still passes; update the hint so the UI does not lie                                                                                                                                | `npm test -- mockAuth`; sign in with the new code                      |
| 12  | **Resend cooldown** 30 s → 60 s                                        | `mockAuth.ts`, `RESEND_COOLDOWN_MS`                                                                                                                                                                                                                     | `60_000`                                                                                                                        | `mockAuth.test.ts` uses the constant (passes). The "30 s" wording in comments and docs.                                                                                                                                          | `npm test -- mockAuth`                                                 |
| 13  | **Relative-date cutoff** 7 days → 3 days                               | `shared/utils/formatDate.ts`, `formatRelativeEnglish` (`days < 7`)                                                                                                                                                                                      | `days < 3`                                                                                                                      | `formatDate.test.ts` ("is relative under a minute, in minutes, hours and days" uses 6 d 23 h; "switches to an absolute date at 7 days")                                                                                          | `npm test -- formatDate`                                               |
| 14  | **Undo toast copy**                                                    | `list/hooks/useMarkAllRead.ts`, the `toast.success` template                                                                                                                                                                                            | e.g. `` `${n} notices marked read` ``                                                                                           | `useMarkAllRead.test.tsx` asserts "30 marked as read" and "29 marked as read"                                                                                                                                                    | `npm test -- useMarkAllRead`                                           |
| 15  | **Badge in the header always shows the total** (CR-002's old rule)     | `list/NoticesListScreen.tsx`, the `unreadCount` passed to `ListHeader`                                                                                                                                                                                  | pass `counts.all` instead of `unreadCount`                                                                                      | `NoticesListScreen.test.tsx` "badge follows the selected filter" must be rewritten                                                                                                                                               | `npm test -- NoticesListScreen`                                        |
| 16  | **Number of skeleton rows**                                            | `list/components/ListSkeleton.tsx`, `ROWS`                                                                                                                                                                                                              | `length: 3`                                                                                                                     | `NoticesListScreen.test.tsx` (skeleton) only checks presence                                                                                                                                                                     | `npm test -- NoticesListScreen`                                        |
| 17  | **Unread dot colour rule**                                             | `list/components/NoticeRow.tsx`, `dotColor`                                                                                                                                                                                                             | change the classes                                                                                                              | the dot matrix in `NoticeRow.test.tsx` ("dot for … is bg-…")                                                                                                                                                                     | `npm test -- NoticeRow`                                                |
| 18  | **Add a sort option** (bigger, 20–30 min)                              | `NoticesApi.ts` (add `sort` to `listNotices` params), `mockNoticesApi.ts` (choose the comparator; add the sort to the **cursor** so paging stays stable), `noticeKeys.feed` (add `sort` to the key), `useNoticesFeed`, a control in `NoticesListScreen` | thread the value end to end                                                                                                     | new cases in `mockNoticesApi.test.ts` and `useNoticesFeed.test.tsx`; bump `QUERY_CACHE_BUSTER` (the key shape changed)                                                                                                           | `npm run check`                                                        |

Tip for the call: change one constant first, run the related test, then say which test you would update and why. The tests that hard-code their own API settings (1–3) will not fail, and that is worth saying out loud.

---

## Appendix A: where the HLD and the code differ

The HLD (`docs/HLD.md`) is a high-level design that lags the code in places. **The code wins.** The lead updates the HLD; this table only records the differences so nobody is surprised.

| #   | Topic (HLD section)        | HLD says                                                                                                                   | Code does                                                                                                                                                                                                                                                                        | Impact                                                    |
| --- | -------------------------- | -------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| 1   | Persister (§7.1)           | dehydrates "only successful queries"                                                                                       | dehydrates any notices-domain query **with data**, even in error status (`persister.ts`)                                                                                                                                                                                         | A failed refetch no longer drops the feed from disk (B-2) |
| 2   | Cache buster (§7.1)        | "app version + schema version"                                                                                             | the constant `'v1-schema1'` (`keys.ts`)                                                                                                                                                                                                                                          | Bump by hand when the persisted shape changes             |
| 3   | Stale rule (§7.4)          | `lastFailureAt > lastSuccessAt`                                                                                            | also counts the cache's `dataUpdatedAt` as a success (`staleRule.ts`)                                                                                                                                                                                                            | A restored feed goes stale when its launch refetch fails  |
| 4   | Root layout snippet (§8)   | `index` has `title: 'Notices'` and `headerRight: HeaderActions`; `stats` title "Stats"; "Continue (dev)" placeholder login | `index` hides the stock header (the list draws its own); `stats` title is "Settings"; detail has a custom `BackButton`; a real MOCK login; an extra `BottomSheetModalProvider`                                                                                                   | Routes and titles differ from the snippet                 |
| 5   | Header actions (§8, §5)    | `HeaderActions` shows "Stats" and "Log out" text links                                                                     | `HeaderActions` is the ⋯ and ⚙ icon buttons inside `ListHeader`; **Log out is the last element of Settings**                                                                                                                                                                     | Log out moved (CR-002)                                    |
| 6   | Folder tree (§5)           | lists a subset of files                                                                                                    | also has `list/lib/`, `list/state/feedHealthStore.ts`, `list/testing/`, `useUnreadCounts`, `useMarkAllRead`, `CategoryPill`, `UnreadBadge`, `MoreActionsSheet`, `HeaderButton`, `PriorityBadge`, `PressableScale`, `FirstLoadEntrance`, `Icon`, `BackButton`, `useEasedProgress` | See section 1.4                                           |
| 7   | Metrics store name (§7.6)  | `metricsStore`                                                                                                             | `useMetricsStore` (file `metricsStore.ts`)                                                                                                                                                                                                                                       | Name only                                                 |
| 8   | Stores table (§7.6)        | four stores                                                                                                                | five: adds `useFeedHealthStore`                                                                                                                                                                                                                                                  | Stale-rule state                                          |
| 9   | `findCachedNotice` (§7.5)  | `findCachedNotice(userId, id)`                                                                                             | `findCachedNotice(queryClient, userId, id)`                                                                                                                                                                                                                                      | Call it with `useQueryClient()`                           |
| 10  | Mark-all toast (§7.7)      | "Marked N as read"                                                                                                         | "{n} marked as read" (`useMarkAllRead.ts`)                                                                                                                                                                                                                                       | Copy                                                      |
| 11  | Hide expired (§6.3)        | "filter `!isExpired` in step 5"                                                                                            | the one line goes in `sortedVisible`                                                                                                                                                                                                                                             | Where to edit (cookbook 5)                                |
| 12  | Test-error trigger (§11)   | a "Trigger test error" button                                                                                              | a long-press on the "Version" row (`StatsScreen.tsx`)                                                                                                                                                                                                                            | Hidden on purpose                                         |
| 13  | Logged events (§11)        | includes "store hydration"                                                                                                 | the logger logs API calls, `auth.signIn/signOut`, login errors and the boundary; **no hydration log**                                                                                                                                                                            | Fewer logs than documented                                |
| 14  | Touch targets (§12)        | `min-h-11 min-w-11`                                                                                                        | `min-h-touch min-w-touch` (the `spacing.touch` token, 44)                                                                                                                                                                                                                        | Same size, token name                                     |
| 15  | Design tokens row (§2)     | palette with "category tints"                                                                                              | tint follows **state**, not category (`cardStateClass`)                                                                                                                                                                                                                          | User decision after CR-003                                |
| 16  | Toasts row (§2)            | "`positionerStyle` gives the 0 pt positioner height"                                                                       | `positionerStyle: { height: 240 }` gives it real height                                                                                                                                                                                                                          | Wording                                                   |
| 17  | Light mode                 | not mentioned                                                                                                              | `app.json` pins `userInterfaceStyle: "light"` (PR #12)                                                                                                                                                                                                                           | Dark mode is off                                          |
| 18  | Status line                | "T1–T4, FIX and T5 merged"                                                                                                 | also merged: system font (#8), CR-002 + CR-003 (#9), light pin (#12)                                                                                                                                                                                                             | Status only                                               |
| 19  | Stale banner copy (PRD F4) | "Showing saved notices. Last updated {time}. May be out of date."                                                          | "Showing saved notices · Updated {relative}. May be out of date." (CR-001)                                                                                                                                                                                                       | Copy                                                      |
| 20  | Logout location (PRD F6)   | "Logout available from the list screen"                                                                                    | at the end of the Settings page                                                                                                                                                                                                                                                  | Moved (CR-002)                                            |

Other drift for the lead (not in the HLD): `docs/ROADMAP.md` still lists `HeaderActions` (Stats + Log out) and the "Continue (dev)" login as T1 deliverables (historical, true at T1) and its §7 stops at the follow-up PR #7 (it does not list the system font, CR-002/003, the README rewrite, the light pin or the phone-digit fix). A comment in `NoticeImage.tsx` says "all four corners at 16" while the code is 14. README section 2 still describes the design accurately for the current code (checked).

---

## Appendix B: glossary

| Term                    | Meaning                                                                                                                                            |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`asOf`**              | The pinned clock of a feed: `now()` on page 1, carried in the cursor for later pages                                                               |
| **Cursor (keyset)**     | Opaque base64 JSON `{v, asOf, g, p, id}` saying "continue after this sort key"                                                                     |
| **DTO**                 | The raw JSON record (snake_case); only the mapper touches it                                                                                       |
| **Hydration**           | Restoring persisted state (stores, query cache) at launch; the splash waits for it                                                                 |
| **Hydration gate**      | The `ready` expression in `RootNavigator`                                                                                                          |
| **Refs**                | `NoticeRef[]`: `{id, category}` for every visible notice; the source of badges and mark-all                                                        |
| **Stale**               | A feed with data whose last request failed after its last success                                                                                  |
| **State-tint**          | The card background chosen by state (expired > emergency > unread > read)                                                                          |
| **Feed**                | One query per `(userId, category)`; an infinite list of pages                                                                                      |
| **Positioner**          | sonner-native's container for toasts; zero-height by default                                                                                       |
| **Reduce Motion**       | The OS accessibility setting; read through `useReducedMotion()`                                                                                    |
| **B-1 … B-5**           | Blockers found during the build: store naming + React Compiler, persister dropping error-state data, old Expo Go, cache shape crash, Hermes `Intl` |
| **CR-001/002/003**      | The PM's change requests (visual polish; header and list clarity; Notices redesign), in `docs/change-requests/`                                    |
| **MOCK**                | The labelled fake auth: any valid NANP number, code `123456`                                                                                       |
| **NANP**                | North American Numbering Plan: 10 digits, area and exchange codes start 2–9, fixed `+1`                                                            |
| **Expo Go / dev build** | The store app that runs the project vs a locally built native app (`npm run *:native`)                                                             |
