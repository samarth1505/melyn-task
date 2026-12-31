# PRD: Melyn Community Notices (React Native, take-home)

Status: Draft v1 for engineering lead review
Audience: Engineering lead (to produce the high-level design)

---

## 1. Context

Melyn is a community platform for First Nations. Members use the mobile app to see notices from their community: emergency alerts, events, service announcements, general updates.

This PRD covers a small React Native (TypeScript, Expo or bare) app built as a hiring take-home. After submission, Melyn will walk through the code on a call and ask for a small live change. So the PRD optimizes for three things: **correctness against the brief, clear structure, and scope the author can explain line by line.**

The app uses a mock API layer over a supplied `notices.json` (45 notices). No real server.

## 2. Goals and non-goals

**Goals**
- Deliver every requirement in the brief, with polished loading, empty, error and stale states.
- Keep data access, state and UI separate so a teammate can extend it.
- Add three light extras that sit on top of the core without changing it: mock login, observability (stats screen + Sentry), and unread tooling (badges + Mark all as read).

**Non-goals**
- Real backend, real SMS/OTP provider, real accounts, sign-up, forgot-password.
- Push notifications, notice creation or admin tooling, multi-community support.
- Localization, tablets, dark-mode polish (note in README as "with more time").

## 3. Users

| User | Need |
|---|---|
| Community member | Quickly see what's new and what's urgent, even on poor signal. |
| Reviewer (Melyn engineer) | Read the code, run it fast, change something live. |

## 4. Scope summary

| # | Feature | Source | Priority |
|---|---|---|---|
| F1 | Notices list (pagination, refresh, filter, priority and read styling) | Brief | P0 |
| F2 | Notice detail (+ persistent read state) | Brief | P0 |
| F3 | Mock API layer (paging, delay, ~1 in 5 failures, failure switch) | Brief | P0 |
| F4 | Offline / stale handling | Brief | P0 |
| F5 | Data edge cases | Brief | P0 |
| F6 | Mock login: phone + fixed OTP | Extra | P1 |
| F7 | Observability: stats screen, console logging, Sentry | Extra | P1 |
| F8 | Mark all as read (current filter) + unread badges on category chips | Extra | P1 |
| F9 | README | Brief | P0 |

Screens: Login (F6), Notices list, Notice detail, Stats (F7). The brief asks for two. The other two are extras, so they must not leak into the core list/detail code.

## 5. Functional requirements

### F1. Notices list
- Order: active notices first, newest first by `published_at`; then expired notices (see F5), also newest first. Ties on `published_at` break by `id` so paging is stable (two notices share 2026-12-27T06:00:00Z). This is a deliberate refinement of "newest first", stated in the README.
- Pages of 10, next page loads on scroll near the end.
- Pull to refresh reloads page 1 and replaces the list.
- Category filter chips: All, Emergency, Event, Service, General. Changing the filter resets paging and starts from page 1.
- High-priority notices are visually distinct (accent border/badge plus label, not colour alone).
- Read notices are visually muted versus unread (e.g. lighter title weight, no unread dot).
- Tapping a notice opens detail.
- States, each with its own UI:
  - Initial loading (skeleton or spinner)
  - Empty (no notices at all; no notices in this category, with "Show all" action)
  - Initial load error with Retry (no cache available)
  - Load-more in progress (footer spinner)
  - Load-more error (inline footer message with Retry; existing items stay)
  - Refresh error (existing list stays; banner/toast with Retry)
  - Stale (see F4)

### F2. Notice detail
- Shows title, department, published date, body, and image if present.
- Opening a notice marks it read. Read state is **persisted to device storage and survives an app restart.**
- States: loading (if fetched by id), not found / error with Retry, image loading and image failed (see F5).
- Back returns to the list, which shows the notice as read immediately (shared state, no refetch).

### F3. Mock API layer
- Reads from `notices.json` (shape: `{ "notices": [...] }`; fields `id, title, body, category, priority, department, published_at, expires_at, image_url`). Maps snake_case to a camelCase app model in the data layer only; `expires_at` and `image_url` are nullable.
- Returns `{ items, nextPage | cursor, total }` for a given page and category.
- "Now" is the device clock, passed into the mock API as an injectable value so it is testable.
- Filters out future-dated notices, then sorts per F1 (active first, expired last, ties by `id`).
- Page size 10. Artificial delay roughly 400–900 ms.
- Fails roughly 1 in 5 requests with a typed error (e.g. `NetworkError`).
- One config flag to disable failures (e.g. `MOCK_FAILURES_ENABLED`), also togglable from the Stats/debug screen so reviewers can flip it live.
- Sorting and filtering live in the mock API, not the UI, so swapping in a real API later changes one module.

### F4. Poor or no network: stale data
- Cache the most recently loaded notices (and the filter they belong to) in persistent storage.
- On launch or on a failed request, show cached notices with a visible **"Showing saved notices. Last updated {time}. May be out of date."** banner and a Retry action.
- Banner clears automatically when any request succeeds. A successful fetch replaces cache.
- Offline detection: treat a failed request as the signal (mock API has no real network); optionally use NetInfo for an extra "You're offline" hint. Design must work with request failure alone.
- With no cache and a failed first load: full-screen error with Retry, not an empty list.

### F5. Data edge cases: proposed defaults

| Case | Proposed behaviour | Rationale |
|---|---|---|
| Very long title | List: truncate to 2 lines with ellipsis. Detail: show in full, wrapping. | Keeps list rows uniform; nothing is hidden on detail. |
| Empty body | Detail shows a muted "No further details provided." In list, omit the preview line. | Avoids a blank screen that looks broken. |
| Expired notice (`expires_at` earlier than now; null = never expires) | Still shown, with an "Expired" tag and muted treatment, **placed at the bottom of the list** after all active notices. Applies to expired emergency notices too. Detail screen also shows the Expired tag. | Members may still need history; hiding silently loses information. Against today's date 15 of 45 are expired, so hiding would remove a third of the data. Hiding is a one-line change in the mock API, noted in README. |
| Image URL missing (`image_url` null, 18 notices) | Omit the image block entirely; no placeholder. | Absence is normal, not an error. |
| Image URL fails (`ntc_0016`, `example.invalid`) | Show a neutral placeholder with "Image unavailable" and layout reserved so the screen doesn't jump. No crash, no retry loop. | Image is supplementary. |
| Published date in the future (`ntc_0020`, 2027-03-03) | Treated as not yet published: **excluded** by the mock API (compared against device clock). The list therefore has 44 notices today. | Showing a notice before its publish date is confusing. |

Decisions confirmed by the product owner: device clock; expired shown tagged, muted and at the bottom; future-dated excluded.

### F6. Mock login: phone + fixed OTP
- Flow: Enter phone number, request OTP, enter OTP, signed in.
- Mock rules (stored in the mock auth module, labelled as mock): any well-formed phone number is accepted; OTP is a fixed code (e.g. `123456`). Wrong OTP shows an error and allows retry. Resend control with a short cooldown.
- Session persisted in secure storage so the user stays signed in across restarts. Logout available from the list screen and clears the session.
- Auth gate: unauthenticated users see Login only.
- Read state, cached notices and "Mark all read" are keyed per user, so two logins on one device don't share read state. Logout does **not** delete read state.
- Out of scope: sign-up, rate limiting, lockout, real SMS.
- Privacy: the phone number is PII. Never log it or send it to Sentry in clear text (see F7).

### F7. Observability: stats screen, console logging, Sentry
**Stats screen (user-visible)**
- Reachable from the list screen (e.g. header menu).
- Shows session metrics collected on-device. Exact metric set to be agreed in the next discussion; proposed starting set:
  - Time to first content (cold start to first notices rendered)
  - API latency (average and p95), request count, failure rate
  - Cache hits vs network loads, last successful sync time
  - Crash-free session indicator / error count this session (from the local error log)
- Contains the **"Simulate failures" switch** from F3.
- Metrics are session-local and in-memory unless the team lead decides otherwise.

**Console logging**
- A thin logger module with levels. Logs API calls (page, category, duration, outcome), state transitions and errors. Silent or reduced in production builds.

**Sentry**
- Integrate the Sentry React Native SDK. Initialize once at app entry. Wrap the root to capture JS errors. Add an error boundary with a friendly fallback screen.
- Report: unhandled errors, caught API failures as breadcrumbs (not as noisy events for the intentional 1-in-5 mock failures), and a performance transaction for first content load.
- DSN comes from environment config. The app must still run if no DSN is set (Sentry becomes a no-op), so the reviewer can run it without credentials.
- Do not send phone numbers or OTPs. Identify users with a non-reversible internal id, with `sendDefaultPii` off.
- Note for engineering: Sentry's native layer does not fully work in Expo Go. A development build (or bare) is needed to verify native crash reporting. The JS layer works in Expo Go. Source maps/upload are a release step; document, don't build.
- A hidden "Trigger test error" action on the Stats screen to prove the integration during the call.

### F8. Mark all as read and unread badges
- **Mark all as read**: a list-header action. Marks **every notice in the currently selected category** as read, including notices on pages not yet loaded (the mock API exposes the ids for the filter). Confirmation not required; show a toast with **Undo**.
- Notices excluded by F5 (future-dated) are not marked. Expired notices are visible, so they are marked.
- Disabled when the filter has zero unread.
- **Unread badges**: each category chip shows its unread count (hidden at 0; "99+" cap). "All" shows total unread. Counts update immediately on open, mark-all and undo.
- Counts come from the full dataset via the mock API, not only loaded pages, so badges stay accurate before the user scrolls.

## 6. Non-functional requirements
- **Structure**: three layers kept separate, with no UI importing the JSON directly:
  1. Data: mock API, storage (read state, cache, session), auth
  2. State: hooks/store per concern (notices query, read state, session, metrics)
  3. UI: screens and presentational components
  The engineering lead owns the exact pattern (e.g. React Query or a reducer/store); the PRD only requires the separation and that the mock API be swappable for a real client behind an interface.
- **Performance**: list scroll stays smooth with `FlatList` virtualization; no unnecessary re-renders on read-state changes.
- **Accessibility**: tappable rows have labels including priority, read state, category; priority not conveyed by colour alone; support dynamic type; touch targets at least 44pt.
- **Reliability**: no unhandled promise rejections; all failures land in a defined UI state.
- **Platforms**: iOS simulator and Android emulator; README gives run steps for both.
- **Privacy**: minimal data on device; no PII in logs or Sentry.

## 7. Acceptance criteria (high level)
1. List loads 10 at a time; reaching the end loads the next 10 until all 44 visible notices are shown (45 minus the future-dated one); end-of-list state is clear. No item repeats or is skipped across pages.
2. Pull to refresh works and recovers from a failure.
3. Each category filter returns only its notices; paging works within a filter.
4. High-priority and read/unread are visually distinguishable.
5. Opening a notice marks it read; it remains read after a force-quit and relaunch.
6. With failures on, load-more failure keeps existing items and offers Retry; initial failure with cache shows stale banner; banner disappears on next success.
7. Each of the five edge cases behaves per F5 with no crash.
8. Login with the fixed OTP succeeds; wrong OTP is rejected; session survives restart; logout returns to Login.
9. Mark all read affects only the current category, offers Undo, and updates badges.
10. Stats screen shows live metrics; a test error appears in Sentry (when DSN set) and is a no-op otherwise.
11. README covers the four required sections.

## 8. README outline (half a page)
1. How to run (iOS simulator / Android emulator), including the failure switch and fixed OTP.
2. Decisions and trade-offs, including all five edge cases and the extras.
3. Before shipping: testing, Sentry release/source maps, CI/CD and releases (EAS or Fastlane), monitoring and alerts, real auth, accessibility audit.
4. With more time.
- **What to test first**: mock API paging and filtering; read-state persistence; stale-banner logic; mark-all-read scope and undo; OTP validation.

## 9. Risks and mitigations

| Risk | Mitigation |
|---|---|
| Extras inflate scope for a "small app" | Extras live in separate modules; core works with them removed. Build order below. |
| Sentry native needs a dev build; reviewer lacks DSN | Make Sentry optional via env; document both paths. |
| Fixed OTP shipped as a "security hole" impression | Label as mock; isolate in mock auth module; README says what replaces it. |
| 1-in-5 failures generate Sentry noise | Treat mock failures as breadcrumbs; no events. |
| Expired-at-bottom ordering departs from literal "newest first" | State it in README as a deliberate choice; easy to revert in the mock API's sort. |
| Expired/future results depend on device clock, so counts change over time | Inject "now" into the mock API; test with fixed dates. |

## 10. Suggested build order
1. Mock API + storage interfaces (F3), then list with paging, filter, states (F1)
2. Detail + persisted read state (F2), stale/offline (F4), edge cases (F5)
3. Mark all read + badges (F8)
4. Login + session gating (F6)
5. Logger, Stats screen, Sentry (F7)
6. README, screen recording/screenshots

## 11. Open items
- Data contract confirmed against `notices.json` (see F3/F5). Edge-case records: long title `ntc_0004`, empty body `ntc_0008`, broken image `ntc_0016`, future date `ntc_0020`.
- Final metric list for the Stats screen (deferred to next discussion).
- Expo (managed + dev build) vs bare: engineering lead to decide; Sentry and secure storage both work with either.
- Sentry project/DSN ownership.

## 12. Verification of the build (for QA/self-review)
- Run on iOS simulator and Android emulator; toggle failures on and off; use airplane mode or failure switch to verify stale banner and recovery.
- Open several notices, force-quit, relaunch: read state intact. Switch login user: read state isolated.
- Walk each edge-case notice from the data.
- Trigger the Sentry test error with and without a DSN.
