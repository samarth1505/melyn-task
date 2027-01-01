# Roadmap: Melyn Community Notices

Status: **complete.** T1–T4 are merged, plus two follow-up tasks (FIX, T5). See §7.
Design: [`HLD.md`](./HLD.md) · Requirements: [`PRD.md`](../PRD.md)

---

## 1. Shape

One **foundation** task, then **three tasks that run in parallel**, each in its own Conductor workspace.

```mermaid
flowchart LR
  T1["T1 · Foundation<br/>contracts frozen"] --> T2["T2 · Notices list<br/>F1 · F4 · F8"]
  T1 --> T3["T3 · Detail + Login<br/>F2 · F5 · F6"]
  T1 --> T4["T4 · Stats + Delivery<br/>F7 (no Sentry) · F9"]
  T2 --> M["Integrate on<br/>main"]
  T3 --> M
  T4 --> M
```

| Task | Size | Runs | Depends on |
|---|---|---|---|
| T1 Foundation | L | first, alone | — |
| T2 Notices list | L | parallel | T1 |
| T3 Detail + Login | M | parallel | T1 |
| T4 Stats + Delivery | S–M | parallel | T1 (README finalised after T2/T3 merge) |

**How parallelism is made safe:**
- T1 ships every shared contract: types, API, stores, query keys, shared UI, routes, and placeholder screens.
- T1 installs every dependency.
- Each parallel task owns a set of folders no other task touches (§4).

---

## 2. T1: Foundation (contract freeze)

**Goal:** a booting Expo Go app with the full data layer, all stores, routing, the auth gate and placeholder screens. Later tasks only fill in their own folders.

### Scope
1. **Scaffold**
   - `create-expo-app` (latest stable SDK, TypeScript, Expo Router), npm.
   - `app.json`: name, slug, scheme. New Architecture on (SDK default).
   - `tsconfig`: `strict`, `noUncheckedIndexedAccess`, `@/*` → `src/*`.
2. **Tooling**
   - ESLint (`eslint-config-expo` flat config) + Prettier + `prettier-plugin-tailwindcss` + `eslint-config-prettier`.
   - `no-restricted-imports` rules: only `mockNoticesApi.ts` may import `src/data/notices.json`; UI may not import `**/api/**`.
   - Scripts: `start`, `ios`, `android`, `typecheck`, `lint`, `format`, `test`, `check` (= typecheck + lint + test).
3. **Dependencies (all, installed once via `npx expo install` / `npm i -D`)**
   - Runtime: `expo-router`, `@tanstack/react-query`, `@tanstack/react-query-persist-client`, `@tanstack/query-async-storage-persister`, `zustand`, `@react-native-async-storage/async-storage`, `expo-secure-store`, `expo-crypto`, `expo-image`, `expo-splash-screen`, `@shopify/flash-list`, `sonner-native`, `react-native-reanimated`, `react-native-gesture-handler`, `react-native-safe-area-context`, `react-native-screens`, `react-native-svg`, `nativewind`, `tailwindcss`.
   - Dev: `jest-expo`, `jest`, `@types/jest`, `@testing-library/react-native`, `eslint`, `eslint-config-expo`, `prettier`, `eslint-config-prettier`, `prettier-plugin-tailwindcss`.
4. **Theme:** NativeWind setup (babel/metro/`global.css` per the guide for the scaffolded SDK). `shared/theme/tokens.ts` holds colours (incl. priority accent, muted, danger), spacing and type scale, consumed by `tailwind.config.js`.
5. **Data:** copy `notices.json` to `src/data/`. Write `model/types.ts`, `categories.ts` (labels + order), `api/dto.ts`, `mapper.ts`, `cursor.ts`, `NoticesApi.ts`, `mockNoticesApi.ts` (HLD §6.3), `instrument.ts`, and `index.ts` (singleton).
6. **Shared**
   - `errors`, `events/emitter` + `apiEvents`, `logger` + `redact`.
   - `storage` adapters + `keys`, `config/env` + `devSettingsStore`.
   - `query/queryClient` + `persister` (HLD §7.1), `utils/formatDate` + `sleep`.
7. **State:** `queryKeys`, `readStore` (+ `useIsRead`), `useNoticeRefs`, `findCachedNotice`, `auth/state/sessionStore` (+ `useUserId`).
8. **Shared UI:** `Screen`, `AppText`, `Button`, `Tag`, `ErrorState`, `EmptyState`, `Spinner`, `Skeleton`, `toast.ts` (sonner wrapper), `HeaderActions` (Stats + Log out). All meet 44 pt targets and have a11y labels.
9. **Routing:** `app/_layout.tsx` with providers, the hydration gate (splash), `Stack.Protected` gate, `<Toaster/>`, and an `ErrorBoundary` export. Thin route files for `login`, `index`, `notice/[id]`, `stats`.
10. **Placeholders** (ownership passes to the parallel tasks):
    - `NoticesListScreen`: plain list of page 1 titles.
    - `NoticeDetailScreen`: title + marks read.
    - `LoginScreen`: "Continue (dev)" button signs in a fixed dev session.
    - `StatsScreen`: failures switch only.
    - `ErrorFallback`: plain text + Try again.
    - `startMetricsCollection()`: no-op.
11. **Tests** (HLD §13, T1 row) all green.

### Exit criteria (contract freeze)
- `npm run check` passes. The app boots on the iOS simulator and the Android emulator in Expo Go: dev login → placeholder list → placeholder detail → back → Stats.
- Every contract in HLD §6–§7 is exported and documented with TSDoc.
- Committed on `main` as **one commit**: `feat(foundation): scaffold, mock API, stores, routing`.

---

## 3. Parallel tasks (start all three from the T1 commit)

Each section works as a self-contained brief for its workspace.

### T2: Notices list (F1, F4, F8)

**Owns:** `src/features/notices/list/**`

**Consumes (read-only):**
- `noticesApi`, `noticeKeys`, `readStore`/`useIsRead`, `useNoticeRefs`, `useUserId`
- shared UI, `toast`, `formatDate`, `categories`

**Build**
1. `hooks/useNoticesFeed.ts`: infinite query, dedupe, load more, out-of-band refresh, stale rule (HLD §7.3–7.4).
2. `components/NoticeRow.tsx`: memoised row with the full anatomy (HLD §9.1). Priority shown with border + tag, read/unread treatment, expired tag + muted, 2-line title, preview omitted for empty body, full a11y label.
3. `components/CategoryChips.tsx`: All/Emergency/Event/Service/General with unread badges (hidden at 0, "99+"), `accessibilityState.selected`.
4. `hooks/useUnreadCounts.ts` and `hooks/useMarkAllRead.ts`, plus `components/MarkAllReadButton.tsx` (disabled at 0 unread; toast with Undo).
5. `components/StaleBanner.tsx`, `ListFooter.tsx` (spinner / error + Retry / end of list), `ListSkeleton.tsx`, empty states incl. **Show all**.
6. `NoticesListScreen.tsx`: FlashList v2 with pull-to-refresh, `onEndReached`, every state from HLD §9.1, and tap → `router.push('/notice/[id]')`.
7. Tests (HLD §13, T2 row).

**Acceptance:** PRD AC **1, 2, 3, 4, 6, 9**, plus the F1 state list and the list half of F5 (long title, empty body preview, expired at bottom).

---

### T3: Notice detail + Mock login (F2, F5, F6)

**Owns:** `src/features/notices/detail/**`, `src/features/auth/api/**`, `src/features/auth/screens/**`

**Consumes (read-only):** `noticesApi`, `noticeKeys`, `findCachedNotice`, `readStore`, `sessionStore`, shared UI, `formatDate`

**Build: detail**
1. `hooks/useNotice.ts`: `initialData` from the list cache, fetch by id on a miss (HLD §7.5).
2. `NoticeDetailScreen.tsx`:
   - Every detail state (HLD §9.2): full title, High priority/Expired tags, department, date, empty-body copy.
   - Mark read once on load.
   - `NotFound` vs `NetworkError` handling.
3. `components/NoticeImage.tsx`: expo-image in a reserved 2:1 box. Shows a loading placeholder, and "Image unavailable" on error with no retry loop. Omitted when `imageUrl` is null.

**Build: login**

4. `api/phone.ts`, `api/mockAuth.ts` (`MOCK_OTP = '123456'`, 30 s cooldown, ~600 ms delay), `api/userId.ts` (salted SHA-256).
5. `screens/LoginScreen.tsx`, two steps:
   - Phone step: masked `+1 (555) 555-0123`, validation error.
   - OTP step: 6-digit input, wrong-code error with retry, resend with countdown, "Change number".
   - On success, `sessionStore.signIn({ userId, phoneLast4, signedInAt })`. The phone is never logged or persisted.
   - A "MOCK: use code 123456" hint is visible in dev.
6. Tests (HLD §13, T3 row).

**Acceptance:** PRD AC **5, 7, 8**. Switching users isolates read state (PRD §12).

---

### T4: Stats, error boundary, delivery (F7 minus Sentry, F9)

**Owns:** `src/features/stats/**`, `src/shared/ui/ErrorFallback.tsx`, `README.md`, `docs/screenshots/**`

**Consumes (read-only):** `apiEvents`, `devSettingsStore`, logger, shared UI

**Build**
1. `state/metricsStore.ts` + `startMetricsCollection.ts`: subscribe to `apiEvents` and aggregate request count, failures, total latency, last success. Derive failure rate and average latency.
2. `screens/StatsScreen.tsx`:
   - The four metrics plus a "Simulate failures" switch with explanatory copy.
   - A "Reset metrics" action.
   - A hidden **Trigger test error** (long-press on the version label) that throws in render.
3. `ErrorFallback.tsx`: friendly copy, "Try again" (Expo Router `retry`), accessible.
4. **README** (half a page plus an appendix), the PRD §8 outline:
   - Run steps for iOS/Android, failure switch, OTP `123456`.
   - Decisions and trade-offs, incl. all edge cases and the deviations from HLD §3.
   - Before shipping: tests, Sentry + source maps, EAS builds/updates, CI, monitoring/alerts, real auth, a11y audit.
   - With more time.
   - What to test first.
5. **After T2/T3 merge:** final a11y checklist across all screens (VoiceOver/TalkBack labels, 44 pt targets, dynamic type at the largest size). Screenshots or a screen recording go in `docs/screenshots/`. Finish the README with the actual behaviour.
6. Tests (HLD §13, T4 row).

**Acceptance:** PRD AC **10 (adapted**: Stats shows live metrics; the test error shows the error boundary fallback**)** and **11**.

---

## 4. Parallel working rules

1. **Path ownership is exclusive.** Edit only the paths listed under "Owns". Everything else is read-only.
2. **Contract changes** (anything in `[T1]` paths, incl. `package.json`) are not made unilaterally. Write the proposed change in the task's PR/merge notes and get the lead's approval. The lead applies it on the integration branch and the other tasks rebase.
3. **No new dependencies** without lead approval (T1 installs everything known).
4. **Test against fakes, not each other.** T2 and T3 work behind T1's dev login, and T2 tests use a fake `NoticesApi`. No task waits on another.
5. **a11y is built in, not bolted on.** T2 and T3 meet the a11y criteria in their own components. T4's final pass is an audit and fixes go back to the owner.
6. **Integration** on `main`, in order T2 → T3 → T4:
   ```
   git merge --squash <task-branch> && git commit   # one commit per task
   npm run check                                    # after each merge
   ```
   Commit messages: `feat(notices-list): …`, `feat(detail-auth): …`, `feat(stats-delivery): …`.

   **As it actually ran:** T3 was merged directly (user-authorised). T2 and T4 each opened a GitHub PR, which was squash-merged after lead review (PR #2, #1, #3). Git hooks (Husky + lint-staged) were added before the parallel tasks started.

---

## 5. Definition of Done (every task)

- `npm run check` is green (typecheck, lint, tests). The Husky pre-commit/pre-push hooks enforce this; never bypass them with `--no-verify`.
- The task's PRD acceptance criteria are verified manually on the **iOS simulator and the Android emulator**, with failures on and off.
- No PII in logs; no unhandled promise rejections (check the Metro console).
- Only owned paths changed (`git diff --stat` against the T1 commit).

---

## 6. Traceability

| PRD | HLD | Task |
|---|---|---|
| F1 Notices list | §7.3, §9.1, §12 | T2 |
| F2 Notice detail + persisted read | §7.5, §7.6, §9.2 | T3 (store: T1) |
| F3 Mock API | §6.2–§6.4 | T1 |
| F4 Offline / stale | §7.1, §7.4 | T2 (persister: T1) |
| F5 Edge cases | §10 | T1 (sort/exclude), T2 (list), T3 (detail) |
| F6 Mock login | §6.5, §7.6, §8 | T3 (session store + gate: T1) |
| F7 Observability (no Sentry) | §6.4, §11 | T4 (logger + events: T1) |
| F8 Mark all read + badges | §7.7 | T2 (refs + readStore: T1) |
| F9 README | §3, §13 | T4 |
| AC 1, 2, 3, 4, 6, 9 | | T2 |
| AC 5, 7, 8 | | T3 |
| AC 10 (adapted), 11 | | T4 |

---

## 7. After the roadmap (as delivered)

| Task | What | PR(s) | Notes |
|---|---|---|---|
| FIX | Post-merge fixes F-1 to F-7 found in lead reviews: relative time on Hermes, phone mask `+1`, login error handling, lazy `Intl`, VoiceOver alerts, chip `tab` role, toast announcements | #4 | Engineering-team task across T1/T2/T3 files |
| T5 | PM change request [CR-001](./change-requests/CR-001-visual-polish.md): presentation-only visual and UX polish (tokens, Atkinson Hyperlegible (later replaced by the system font), icons, Reanimated motion + Reduce Motion, restyled list/detail/login/stats). Added scope: inset detail image + loading shimmer. Made the toast Undo reachable with TalkBack (CR-FIX-1) | #6 (Impeccable skills), #5 (restyle) | `DESIGN.md` / `PRODUCT.md` at the repo root |
| Follow-ups | F-8 (toast fades, so accessibility bounds match), F-10 (login placeholder copy), HLD/ROADMAP/README refresh, device run guide | this PR | F-9 was a tool false positive (icons were already hidden) |

