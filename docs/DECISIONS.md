# Decision Log: Melyn Community Notices

Every real decision made while building the app, in one place, written to be **understood and memorised quickly**. The companion [`LLD.md`](./LLD.md) says _what the code is_; this file says _why it is that way and who decided it_.

**Status labels:** ✅ implemented · 🟡 proposed or future (**not built**) · ♻️ superseded (the entry says by what) · ❌ rejected.

## Contents

- [The 20 things to remember](#the-20-things-to-remember)
- [Talk tracks](#talk-tracks-say-these-aloud)
- [1. How to read this log](#1-how-to-read-this-log)
- [2. Timeline](#2-timeline)
- [3. Decision entries](#3-decision-entries)
- [4. Supersession chains](#4-supersession-chains)
- [5. Deviations from the PRD and the change requests](#5-deviations-from-the-prd-and-from-the-pms-change-requests)
- [6. Problems found and lessons learned](#6-problems-found-and-lessons-learned)
- [7. Open, proposed and parked items](#7-open-proposed-and-parked-items)
- [8. Likely questions on the walkthrough call](#8-likely-questions-on-the-walkthrough-call)
- [9. Numbers and names cheat sheet](#9-numbers-and-names-cheat-sheet)

---

## The 20 things to remember

1. **Three layers (Data → State → UI), enforced by ESLint**: UI never imports `api/`; only the mock API imports the JSON. (A-05)
2. **The mock API sits behind a `NoticesApi` interface**, so a real backend is a one-line swap. (A-04)
3. **Opaque keyset cursor with a pinned `asOf`**: paging is stable, nothing repeats or skips. (E-08)
4. **Expired notices are shown but sorted last; future-dated ones are hidden.** (P-01, P-02)
5. **Failures are injected on list and detail only; `listNoticeRefs` never fails**, so badges and mark-all stay reliable. (E-09)
6. **TanStack Query + a 7-day persisted cache** is the whole offline story. (S-01, S-04)
7. **Stale = the last request failed after the last success** (the cache's own time counts as a success). (O-01, O-02)
8. **Read state is per user, persisted, and survives logout.** (P-10, S-12)
9. **`userId` is a salted SHA-256 of the phone**; the phone itself is never stored or logged. (U-01, U-03)
10. **No Sentry**: a levelled logger plus an error boundary instead. (P-14)
11. **Stores are named `use…`** because the React Compiler broke the app at launch otherwise (B-1). (S-06)
12. **Persist any query that has data**, even in error status (B-2). (S-07)
13. **No `Intl.*` at module top level**: Hermes lacks some constructors (B-5). (E-13)
14. **Card tint follows state: expired > emergency > unread > read.** (P-20)
15. **The unread badge follows the selected filter; mark-all covers the selected category; Undo restores only what it changed.** (P-19, P-08, S-11)
16. **System font, one token file, a lint rule bans hex colours elsewhere.** (V-02, V-15)
17. **Toast accessibility = announce + real positioner height + fade instead of slide + 10 s with a screen reader.** (X-05 to X-08)
18. **Husky hooks are the only gate (no CI); never `--no-verify`.** (T-05, T-06)
19. **`main` is the integration branch; every task lands through a PR and a squash merge.** (G-01, G-03)
20. **README section 4 is proposals only**: unread-first ordering, cross-device read state, notification preferences, auto-archive, localisation, search, "Clear". (L-08)

---

## Talk tracks (say these aloud)

### The 2-minute version

> I built a React Native and TypeScript app on Expo SDK 58 for community notices: login, a filterable list, a detail screen and a Settings page. There is no backend, so a mock API serves the 45 supplied notices with paging, a 400 to 900 millisecond delay and about one request in five failing, so every loading, error and offline state is real.
>
> The design is three layers: data, state and UI, and ESLint enforces the boundaries. UI never imports the API; it goes through hooks. Server state is TanStack Query with a seven-day persisted cache, which gives me offline and the stale banner for free. Client state is small Zustand stores: session in secure storage, read state per user, a dev switch for failures.
>
> The mock API pages with an opaque keyset cursor that pins the clock, so paging is stable. Expired notices stay visible but sort last; the future-dated one is hidden. Unread badges and mark-all use a separate refs call that never fails, so they work before you scroll.
>
> Accessibility and polish were deliberate: 44 point targets, labels on everything, meaning never by colour alone, Reduce Motion honoured, and the toast's Undo made reachable for screen readers. I dropped Sentry on purpose and used a logger and an error boundary. Quality is enforced by Husky hooks, with 192 tests. What I would change first is the list of things in the README's proposals: unread-first ordering and server-side read state.

### The 10-minute version (about a minute and a half per block)

1. **What and why (1 min).** A take-home for Melyn, a community platform for First Nations. Four screens. The review is a code walkthrough plus a live change, so every line had to be explainable. I treated the PRD as the contract and recorded every deviation.
2. **Architecture (2 min).** Data → State → UI. Feature folders with layers inside. The `NoticesApi` interface is the seam: mock today, HTTP tomorrow, changed in one line in `api/index.ts`. Two lint rules protect it. I can open `app/_layout.tsx` and show the providers, the hydration gate and `Stack.Protected`.
3. **The mock API (1.5 min).** Visibility (published not in the future), sort (active first, newest first, ties by id), keyset cursor `{v, asOf, g, p, id}`, pinned `asOf`. Failures only on list and detail; refs never fail. Everything non-deterministic (clock, random, sleep) is injected, so the tests are deterministic.
4. **State and offline (1.5 min).** Query keys carry the user id. Feed per category, persisted with 7-day max age. The stale rule: a failure after the last success, with the cache time counting as a success. Load-more failures show a footer error, not the banner. Refresh is out of band so a failure keeps the list.
5. **Read state, badges, mark-all (1 min).** Per-user map in AsyncStorage, per-row selector so one row re-renders. Counts come from the refs list. Mark-all covers the whole category, shows an Undo toast, and Undo restores only what it marked.
6. **UI and accessibility (1.5 min).** Card tint by state: expired, then emergency, then unread, then read. Pill, dot, weight and badge carry meaning, never colour alone. One token file, a lint rule against hex colours, system font. Toast fix: announce, give the positioner height, fade instead of slide, ten seconds with a screen reader.
7. **Quality and process (1 min).** `npm run check` is typecheck, lint and 192 tests. Husky runs it on commit and push; no CI. Work ran as parallel tasks merged by pull request and squash.
8. **Limits and what I would do next (0.5 min).** No end-to-end tests, iOS taps never driven, mock OTP and a brute-forceable hashed id. Next I would add real auth and server-side read state, then unread-first ordering.

---

## 1. How to read this log

### Entry template

Every entry has exactly these fields, in this order:

> **ID · Title**
> **Decision** what was decided · **Why** the reason · **Rejected** alternatives considered · **Decided by and when** · **Evidence** PR, commit or section · **Status**

### Who decided (legend)

| Tag                   | Meaning                                                                                      |
| --------------------- | -------------------------------------------------------------------------------------------- |
| **Owner**             | The project owner (the person who will walk through the code) made the call, often in review |
| **PM requirement**    | Stated by the product manager in the PRD or a change request (CR-001, CR-002, CR-003)        |
| **Lead rec. → owner** | The engineering lead recommended it and the owner accepted it                                |
| **Found / necessity** | Forced by something found during testing or by a technical constraint; no real alternative   |

### Evidence conventions

- **PR #n** and **commit hashes** are public (`git log`, GitHub).
- **Planning** means the design phase before any code: the owner asked the engineering lead to produce the HLD and roadmap and to **ask before deciding anything the PRD did not settle**; `docs/HLD.md` §2 states that every decision in its table was confirmed with the owner before drafting (commit `2a07797`).
- **Shared context / tracker** means the two coordination notes the engineering lead kept for the task sessions (frozen contracts, rules, decisions table, blockers B-1 to B-5, follow-ups F-1 to F-10). They are **not in the repo**; sections are cited by number.
- **Inbox** means a task session's own status file. Dates are from the git history (the author's local time).
- **HLD §n**, **PRD Fn**, **CR-00n §n** point to files in `docs/` and the repo root.

---

## 2. Timeline

| Phase                           | When                    | What happened                                                                                                                                                                                      | PR / commit                                                                |
| ------------------------------- | ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| **0. Planning and HLD**         | 2026-12-31              | The PM's PRD arrives. The owner asks the engineering lead to produce an HLD and a 4-task roadmap and to ask about every open decision. Locked: stack, Sentry dropped, cursor design, no hooks yet. | `2a07797` docs: PRD, HLD, roadmap                                          |
| **1. T1 Foundation**            | 2026-12-31              | Scaffold, mock API, stores, routing, auth gate, placeholders; all dependencies and contracts frozen.                                                                                               | `0bd2002`                                                                  |
| **2. The T1 fixes**             | 2026-12-31              | Verification found a launch crash (B-1) and a dropped cache (B-2); then old Expo Go (B-3) and a detail crash (B-4). Native run scripts, Husky hooks and app ids added.                             | `81a5e42`, `872e438`, `64abc6b`                                            |
| **3. T2 / T3 / T4 in parallel** | 2026-12-31 → 2027-01-01 | T4 found the Hermes `Intl` crash (B-5) and paused everyone; T3 fixed it and was merged directly (one-off). T2 (list) and T4 (stats, error boundary, README) followed.                              | T3 `66a4cca`, `e676064`, `09b7dc2`; T2 PR #2 `386f5ff`; T4 PR #1 `fc59274` |
| **4. PR-based merges**          | 2027-01-01              | Decision: tasks push a branch, open a PR, the lead evaluates, the owner squash-merges. T4 Phase B (README, screenshots, a11y audit) on a fresh branch.                                             | PR #3 `2386f4a`                                                            |
| **5. FIX**                      | 2027-01-01              | Follow-ups F-1 to F-7 from the reviews (Hermes relative time, phone mask, login errors, lazy `Intl`, VoiceOver, chip role, toast).                                                                 | PR #4 `3799631`                                                            |
| **6. T5: CR-001 restyle**       | 2027-01-01              | PM's visual polish CR: tokens, icons, motion, inset image, fixed header. Toast a11y fixed (CR-FIX-1). Impeccable design skills split into their own PR.                                            | PR #6 `1a5b262`, PR #5 `90e5ff5`, PR #7 `4e763be`                          |
| **7. System font**              | 2027-01-01              | Owner replaces Atkinson Hyperlegible with SF Pro / Roboto.                                                                                                                                         | PR #8 `dbf6c8a`                                                            |
| **8. T6: CR-002 + CR-003**      | 2027-01-01              | Header icons, More actions sheet, unread badge, Settings page, then the PM's teal redesign, with seven owner review rounds folded in.                                                              | PR #9 `fa41ff8`; screenshots PR #10 `544c779`                              |
| **9. README and publish**       | 2027-01-01              | README rewritten to the brief's four sections; light mode pinned; Conventions section; CR files moved; repo made public after a secret scan.                                                       | PR #11 `d65c363`, #12 `47372e7`, #13 `ad098cd`, #14 `76bee5f`              |
| **10. Late fixes**              | 2027-01-01 → 2027-01-02 | iOS login input alignment; the hidden 11th phone digit; README test count.                                                                                                                         | PR #15 `2576627`, #16 `89a1b50`, #17 `2268b48`                             |

```mermaid
flowchart LR
  P["0 Planning and HLD"] --> T1["1 T1 Foundation"]
  T1 --> F1["2 T1 fixes B-1 to B-4"]
  F1 --> PAR["3 T2, T3, T4 in parallel (B-5)"]
  PAR --> PR["4 PR-based merges"]
  PR --> FX["5 FIX F-1 to F-7"]
  FX --> T5["6 T5 CR-001"]
  T5 --> SF["7 System font"]
  SF --> T6["8 T6 CR-002 and CR-003"]
  T6 --> RD["9 README and publish"]
  RD --> LF["10 Late fixes"]
```

---

## 3. Decision entries

Each entry: **Decision · Why · Rejected · Decided by and when · Evidence · Status**. IDs group by theme: P product, E data, A architecture, S state, O offline, U auth, V UI, X accessibility, M motion, T tooling, G git and process, L documentation.

### A. Product and PRD interpretation

#### P-01 · Expired notices stay visible, tagged and last

- **Decision:** Show expired notices with an "Expired" label and a muted card, after every active notice (emergency included).
- **Why:** Hiding them would silently drop a third of the data (15 of 44); showing them last keeps history without crowding out live notices.
- **Rejected:** Hide expired (a one-line change, kept as a documented option); mix them in by date.
- **Decided by and when:** **PM requirement** (PRD F5, confirmed by the product owner), Planning, 2026-12-31.
- **Evidence:** PRD F5; HLD §10; `compareNotices` in `mockNoticesApi.ts`; README §2 Part 1.
- **Status:** ✅

#### P-02 · Future-dated notices are excluded everywhere

- **Decision:** A notice published after "now" is invisible: not in the list, the refs, or by id (`NotFoundError`). `ntc_0020` is the only one, so 44 of 45 are visible.
- **Why:** Showing a notice before its publish date is confusing.
- **Rejected:** Show it as "upcoming".
- **Decided by and when:** **PM requirement** (PRD F5), Planning, 2026-12-31.
- **Evidence:** PRD F5; `sortedVisible` and `getNotice` in `mockNoticesApi.ts`; test "throws NotFoundError for a future-dated id".
- **Status:** ✅

#### P-03 · "Now" is the device clock, injected

- **Decision:** The mock API takes `now()` as a dependency: `new Date()` in the app, a fixed `2026-12-31T00:00:00Z` in tests.
- **Why:** Testable and deterministic. Side effect: counts drift with the real date (documented in LLD §18).
- **Rejected:** A hard-coded date; server time.
- **Decided by and when:** **PM requirement** (PRD F3/F5), Planning, 2026-12-31.
- **Evidence:** PRD F3, F5; `api/index.ts`; HLD §1.1 (a notice expires at 2026-12-31T01:00Z).
- **Status:** ✅

#### P-04 · Sort: active first, newest first, ties by id

- **Decision:** Sort key `(isExpired, publishedAt desc, id asc)`. Two notices share a timestamp (`ntc_0004`, `ntc_0019`), so the id makes paging stable.
- **Why:** A deliberate refinement of "newest first": expired-last plus a deterministic tie-break.
- **Rejected:** Pure newest-first; unstable ties.
- **Decided by and when:** **PM requirement** (PRD F1), Planning, 2026-12-31.
- **Evidence:** PRD F1; HLD §6.3; `compareNotices`; test "breaks the published_at tie deterministically".
- **Status:** ✅

#### P-05 · Page size 10, delay 400–900 ms, about 1 in 5 failures

- **Decision:** `pageSize: 10`, `delayMs: [400, 900]`, `failureRate: 0.2` in the `noticesApi` singleton.
- **Why:** Straight from the brief: every loading, error and offline state must be reachable.
- **Rejected:** Fixed delay; a lower failure rate.
- **Decided by and when:** **PM requirement** (brief, PRD F3), Planning, 2026-12-31.
- **Evidence:** `src/features/notices/api/index.ts`; PRD F3.
- **Status:** ✅

#### P-06 · Failures can be switched off two ways

- **Decision:** An env default (`EXPO_PUBLIC_MOCK_FAILURES_ENABLED`, default on) and a live "Simulate failures" switch in Settings, persisted.
- **Why:** A reviewer can flip failures during the call without rebuilding.
- **Rejected:** A build-time flag only.
- **Decided by and when:** **PM requirement** (PRD F3), Planning, 2026-12-31.
- **Evidence:** `shared/config/env.ts`, `devSettingsStore.ts`, `StatsScreen.tsx`; `.env.example`.
- **Status:** ✅

#### P-07 · Stale banner copy

- **Decision:** "Showing saved notices · Updated {relative}. May be out of date." plus a Retry button.
- **Why:** Keeps all three parts the PRD asked for (saved, when, may be outdated) in a shorter line with relative time.
- **Rejected:** The PRD wording "Last updated {time}".
- **Decided by and when:** **Owner** approved the CR-001 wording at T5 planning, 2027-01-01 (♻️ replaces the PRD wording).
- **Evidence:** PRD F4; CR-001; `StaleBanner.tsx`; PR #5.
- **Status:** ✅

#### P-08 · Mark all as read covers the selected category, including unloaded pages

- **Decision:** The ids come from the refs list, so notices on pages not yet loaded are marked too. Expired notices are included; future-dated ones are not.
- **Why:** "Mark all" must mean all, not "all I have scrolled".
- **Rejected:** Only loaded items.
- **Decided by and when:** **PM requirement** (PRD F8), Planning, 2026-12-31.
- **Evidence:** PRD F8; `idsInCategory` in `list/lib/unread.ts`; test "marks only the selected category, including unloaded pages".
- **Status:** ✅

#### P-09 · Unread counts come from the full dataset

- **Decision:** Chip counts and the header badge are computed from `listNoticeRefs` minus the read map, not from loaded rows.
- **Why:** Badges must be right before the user scrolls.
- **Rejected:** Count loaded items only.
- **Decided by and when:** **PM requirement** (PRD F8), Planning, 2026-12-31.
- **Evidence:** PRD F8; `useUnreadCounts`, `computeUnreadCounts`; HLD §7.7.
- **Status:** ✅

#### P-10 · Read state is per user and survives logout

- **Decision:** `byUser[userId][noticeId] = readAtMs`, persisted; logging out clears only the session.
- **Why:** Two logins on one device must not share read state; signing back in restores yours.
- **Rejected:** A single global read set; deleting read state on logout.
- **Decided by and when:** **PM requirement** (PRD F6), Planning, 2026-12-31.
- **Evidence:** PRD F6, §12; `readStore.ts`; test "isolates read state per user".
- **Status:** ✅

#### P-11 · Mock login: any valid number plus a fixed code

- **Decision:** Any well-formed number is accepted; the code is `123456` (6 digits); resend after 30 s; a 600 ms fake send delay. All of it lives in one labelled mock module.
- **Why:** There is no SMS provider; a labelled mock keeps the demo honest and the real replacement obvious.
- **Rejected:** A real provider; a lockout or rate limit (out of scope).
- **Decided by and when:** **PM requirement** (PRD F6); values **Lead rec. → owner**, Planning, 2026-12-31.
- **Evidence:** PRD F6; HLD §2 (OTP row); `mockAuth.ts`.
- **Status:** ✅

#### P-12 · Phone numbers are NANP 10-digit with a fixed +1

- **Decision:** Input is masked `(604) 555-0123`; validation is the NANP rule (area and exchange codes start 2–9); a pasted leading `1` is dropped.
- **Why:** Melyn serves First Nations communities in Canada, and this needs no extra dependency.
- **Rejected:** `libphonenumber-js` E.164; any 7–15 digits.
- **Decided by and when:** **Lead rec. → owner**, Planning, 2026-12-31.
- **Evidence:** HLD §2 (Phone format); `features/auth/api/phone.ts`.
- **Status:** ✅

#### P-13 · Stats are minimal: four metrics, in memory

- **Decision:** Request count, failure rate, average latency, last successful sync. Session-local, reset with a button.
- **Why:** Enough to show observability without scope creep.
- **Rejected:** The PRD's proposed set (p95, cache-hit ratio, time to first content, crash-free sessions); persisted history.
- **Decided by and when:** **Owner**, Planning, 2026-12-31.
- **Evidence:** HLD §2, §3; `metricsStore.ts`; PR #1.
- **Status:** ✅

#### P-14 · Sentry was dropped

- **Decision:** No crash-reporting service. A levelled logger plus an error boundary with a friendly fallback, and a hidden test-error trigger on Settings.
- **Why:** Sentry's native layer needs a dev build, which breaks the Expo Go-only run path; the reviewer should run the app with no credentials.
- **Rejected:** Sentry wired as a no-op without a DSN.
- **Decided by and when:** **Owner**, Planning, 2026-12-31.
- **Evidence:** HLD §2 (Crash reporting), §3; PRD F7 deviation; README §3 ("Crash reporting").
- **Status:** ✅

#### P-15 · Log out moved to the end of the Settings page

- **Decision:** Log out is the last, full-width, light-red button on Settings, apart from everything else.
- **Why:** A destructive action should not sit beside a header icon where it is easy to hit by accident.
- **Rejected:** Keep the text link in the header (as PRD F6 said).
- **Decided by and when:** **PM requirement** (CR-002 §3.3), 2027-01-01.
- **Evidence:** CR-002; PR #9; `StatsScreen.tsx`; test "ends with a full-width Log out that only signs out".
- **Status:** ✅

#### P-16 · The Settings page is the existing Stats screen, and the route stays `/stats`

- **Decision:** The gear opens `/stats`; its title says "Settings". The file and folder keep the old name.
- **Why:** No new screen was wanted, and renaming the route touches tests and deep links for no user benefit.
- **Rejected:** Rename the route and folder to `settings`.
- **Decided by and when:** **PM requirement** (CR-002 §3.3) and **Owner** (keep the route), 2027-01-01.
- **Evidence:** CR-002; tracker decisions table (T6 / CR-002); `app/_layout.tsx`.
- **Status:** ✅

#### P-17 · No search and no "Clear" action

- **Decision:** The header has the title, the unread badge, a three-dot menu and a gear. Search and "Clear" are not built.
- **Why:** Search needs a behaviour definition and "Clear" needs a product definition; CR-002 already listed "Clear" as future scope.
- **Rejected:** Build a search field from the redesign image.
- **Decided by and when:** **Owner**, when resolving CR-003 conflicts, 2027-01-01.
- **Evidence:** CR-002 §7; CR-003; README §4; tracker change log 2027-01-01.
- **Status:** 🟡 (future, not built)

#### P-18 · The "MOCK: use code 123456" hint is always visible

- **Decision:** The Login screen shows the code so a reviewer can sign in.
- **Why:** Reviewers have no SMS; a hidden code would block them.
- **Rejected:** Show it only in `__DEV__` (moved to README "with more time").
- **Decided by and when:** **Owner**, answering the T3 task session, 2026-12-31.
- **Evidence:** T3 inbox decision 2; `LoginScreen.tsx`; README deviations.
- **Status:** ✅

#### P-19 · The unread badge follows the selected filter

- **Decision:** The number beside "Notices" is the unread count of the selected category (the total on All).
- **Why:** It tells the user what "Mark all as read" will affect right now.
- **Rejected:** CR-002's rule: always the total across categories.
- **Decided by and when:** **Owner**, review round 4 on PR #9, 2027-01-01 (♻️ overrides CR-002 §3.4).
- **Evidence:** PR #9; test "badge follows the selected filter"; `NoticesListScreen.tsx`.
- **Status:** ✅

#### P-20 · Card tint follows state, not category

- **Decision:** Expired wins (muted), then emergency keeps red, then every unread notice is light teal-green, then read notices are plain white.
- **Why:** State is what the user acts on. It also keeps the list calm: only emergency stays saturated.
- **Rejected:** The PM's per-category tints (CR-003): event green, service teal, general white.
- **Decided by and when:** **Owner**, review round 5 on PR #9, 2027-01-01 (deviates from CR-003; the PM is to be told).
- **Evidence:** PR #9; `cardStateClass` in `NoticeRow.tsx`; the tint matrix tests; DESIGN.md.
- **Status:** ✅

#### P-21 · Unread dot colour rule

- **Decision:** The unread dot is red on emergency notices only, grey on expired ones, teal otherwise.
- **Why:** Red is reserved for emergency; a grey dot on an expired card avoids teal on that surface.
- **Rejected:** Red for every high-priority notice (the round-5 rule).
- **Decided by and when:** **Owner**, review round 6 on PR #9, 2027-01-01 (♻️ replaces round 5).
- **Evidence:** PR #9; `dotColor` in `NoticeRow.tsx`; dot matrix tests.
- **Status:** ✅

#### P-22 · Priority badge beside the category pill; Expired label top-right

- **Decision:** On every card the category pill and (if high priority) the badge sit top-left; the compact Expired label and the dot sit top-right.
- **Why:** Separates "what it is" from "what state it is in".
- **Rejected:** Badge on the right; a left accent bar.
- **Decided by and when:** **Owner**, review round 7 on PR #9 ("go" on three recommendations), 2027-01-01.
- **Evidence:** T6 inbox round 7; PR #9; `NoticeRow.tsx`.
- **Status:** ✅

#### P-23 · Row dates are relative for 7 days, then absolute

- **Decision:** "2 h ago", "3 d ago", then "Dec 18, 2026". Detail keeps the full absolute date.
- **Why:** Recent notices feel live; older ones need a real date.
- **Rejected:** Always absolute; always relative.
- **Decided by and when:** **Owner**, T5 planning, 2027-01-01.
- **Evidence:** tracker/shared context T5 decisions; `formatNoticeDate`; PR #5.
- **Status:** ✅

#### P-24 · The app is pinned to light mode

- **Decision:** `userInterfaceStyle: "light"` in `app.json`.
- **Why:** The palette is light-only; on a phone in dark mode the keyboard and system chrome turned dark around a light app.
- **Rejected:** Build dark mode (a PRD non-goal).
- **Decided by and when:** **Owner**, approved PR #12, 2027-01-01.
- **Evidence:** PR #12 `47372e7`; `app.json`.
- **Status:** ✅

#### P-25 · Haptics were skipped

- **Decision:** No `expo-haptics`. README lists haptics under proposals.
- **Why:** Not required; kept the dependency list and the review small.
- **Rejected:** Haptics on chips and mark-all.
- **Decided by and when:** **Owner**, T5 planning, 2027-01-01.
- **Evidence:** shared context T5 table; README §4.
- **Status:** 🟡 (future, not built)

### B. Data and edge cases

#### E-01 · Very long title: two lines in the list, full on detail

- **Decision:** `ntc_0004` (119 characters) is clamped to 2 lines with an ellipsis in rows and wraps fully on the detail screen.
- **Why:** Uniform rows; nothing is hidden for good.
- **Rejected:** Truncate everywhere; expand in place.
- **Decided by and when:** **PM requirement** (PRD F5 proposed defaults, confirmed), Planning, 2026-12-31.
- **Evidence:** PRD F5; HLD §10; `NoticeRow.tsx` (`numberOfLines={2}`); README §2.
- **Status:** ✅

#### E-02 · Empty body: no preview in the list, a quiet line on detail

- **Decision:** `ntc_0008` shows no summary row in the list and "No further details provided." on detail.
- **Why:** A blank detail screen looks broken; an explicit line says it is intentional.
- **Rejected:** Show an empty body.
- **Decided by and when:** **PM requirement** (PRD F5), Planning, 2026-12-31.
- **Evidence:** PRD F5; `NoticeDetailScreen.tsx`; test "shows the empty-body copy".
- **Status:** ✅

#### E-03 · No image: omit the block

- **Decision:** 18 notices have `image_url: null`; the image block is not rendered at all.
- **Why:** Absence is normal, not an error.
- **Rejected:** A placeholder for every missing image.
- **Decided by and when:** **PM requirement** (PRD F5), Planning, 2026-12-31.
- **Evidence:** PRD F5; `NoticeDetailScreen.tsx` (`notice.imageUrl ?`).
- **Status:** ✅

#### E-04 · Broken image: a reserved box, "Image unavailable", no retry loop

- **Decision:** `ntc_0016` (`example.invalid`) shows the same 2:1 box with an icon and text.
- **Why:** No layout jump, and `expo-image` would otherwise retry a permanently broken URL.
- **Rejected:** Hide the block on error; auto-retry.
- **Decided by and when:** **PM requirement** (PRD F5), Planning, 2026-12-31.
- **Evidence:** `NoticeImage.tsx`; test "renders the image box and falls back to Image unavailable".
- **Status:** ✅

#### E-05 · Key lists by `id`, never by title

- **Decision:** `keyExtractor` and every lookup use the id.
- **Why:** Titles repeat (three notices are called "Flu shot clinic dates").
- **Rejected:** Key by title.
- **Decided by and when:** **Found / necessity**, found while reading the data, Planning, 2026-12-31.
- **Evidence:** shared context §1; README Conventions; `NoticesListScreen.tsx` (`keyExtractor`).
- **Status:** ✅

#### E-06 · Expiry is compared numerically, not as strings

- **Decision:** `isExpired` uses `Date.parse` on both sides.
- **Why:** The data has second precision while `toISOString()` adds milliseconds, so string comparison mishandles exact boundaries.
- **Rejected:** Lexical comparison.
- **Decided by and when:** **Found / necessity**, T1, 2026-12-31.
- **Evidence:** `api/mapper.ts` comment; `mapper.test.ts`; commit `0bd2002`.
- **Status:** ✅

#### E-07 · Dates stay ISO strings in the model

- **Decision:** `publishedAt` and `expiresAt` are strings, formatted only in the UI.
- **Why:** The query cache is persisted as JSON; a `Date` would come back as a string after a restart.
- **Rejected:** `Date` objects with revivers.
- **Decided by and when:** **Lead rec. → owner**, Planning, 2026-12-31.
- **Evidence:** HLD §6.1; `model/types.ts`.
- **Status:** ✅

#### E-08 · Opaque keyset cursor with a pinned `asOf`

- **Decision:** Cursor = base64 JSON `{v, asOf, g, p, id}`. Page 1 uses `now()`; later pages reuse the cursor's `asOf`. `g` is the sort group so expired-last paging resumes correctly.
- **Why:** Stable under ties and changing data; a notice cannot flip from active to expired mid-scroll and appear twice; closer to a real API.
- **Rejected:** Page numbers or offsets.
- **Decided by and when:** **Owner** (locked decision), Planning, 2026-12-31.
- **Evidence:** HLD §2 (Pagination), §6.3; `api/cursor.ts`; test "pins asOf across pages".
- **Status:** ✅

#### E-09 · Failures on list and detail only; refs never fail

- **Decision:** `maybeFail` runs in `listNotices` and `getNotice`; `listNoticeRefs` only delays.
- **Why:** Exercises every error state while keeping badges and mark-all deterministic.
- **Rejected:** Fail every endpoint; fail only the list.
- **Decided by and when:** **Owner** (locked decision), Planning, 2026-12-31.
- **Evidence:** HLD §2, §3; `mockNoticesApi.ts`; test "never injects failures into listNoticeRefs".
- **Status:** ✅

#### E-10 · A separate refs call powers badges and mark-all

- **Decision:** `listNoticeRefs()` returns `{id, category}` for every visible notice; `useNoticeRefs` caches and persists it.
- **Why:** Counts and mark-all need the whole set, not the loaded page.
- **Rejected:** Derive from loaded pages; fetch all notices.
- **Decided by and when:** **Lead rec. → owner**, Planning, 2026-12-31.
- **Evidence:** HLD §7.7; `state/useNoticeRefs.ts`.
- **Status:** ✅

#### E-11 · snake_case lives only in the DTO and the mapper

- **Decision:** `dto.ts` has the raw shape; `toNotice` maps to camelCase; everything above is camelCase.
- **Why:** One place to change when the real API shape arrives.
- **Rejected:** Use the raw JSON shape in the UI.
- **Decided by and when:** **PM requirement** (PRD F3) as a **Lead rec. → owner** layer rule, Planning, 2026-12-31.
- **Evidence:** PRD F3; HLD §4 rule 3; `api/dto.ts`, `api/mapper.ts`.
- **Status:** ✅

#### E-12 · Clock, randomness and delay are injected into the mock

- **Decision:** `createMockNoticesApi({ now, random, sleep, delayMs, failureRate, failuresEnabled, pageSize })`.
- **Why:** Tests are deterministic and instant.
- **Rejected:** Read `Date.now()` and `Math.random()` inside the module.
- **Decided by and when:** **PM requirement** (PRD F3), Planning, 2026-12-31.
- **Evidence:** `MockNoticesApiDeps`; `mockNoticesApi.test.ts` (`makeApi`).
- **Status:** ✅

#### E-13 · No `Intl.*` at module top level

- **Decision:** Date formatters are built lazily, once, with plain-JavaScript fallbacks.
- **Why:** Hermes in Expo Go 58 has no `Intl.RelativeTimeFormat`; an eager constructor crashed the app on import (blocker B-5).
- **Rejected:** A polyfill package; a try/catch at the top level.
- **Decided by and when:** **Found / necessity**, B-5 found 2026-12-31; owner approved the fix to a T1-owned file.
- **Evidence:** commit `e676064`; PR #4 (F-4); README Conventions; `shared/utils/formatDate.ts`.
- **Status:** ✅

#### E-14 · Relative times are hand-rolled English on Hermes

- **Decision:** "just now", "N min ago", "N h ago", "N d ago", then an absolute date; used when `Intl.RelativeTimeFormat` is missing, and always for list rows.
- **Why:** Without it Settings' "last sync" always read as a date on a device (F-1).
- **Rejected:** Add `@formatjs/intl-relativetimeformat`.
- **Decided by and when:** **Found / necessity**, F-1, follow-up fixed in PR #4, 2027-01-01.
- **Evidence:** PR #4; `formatRelativeEnglish`; `formatDate.test.ts`.
- **Status:** ✅

### C. Architecture

#### A-01 · Expo, Expo Go-compatible, no native-only dependencies

- **Decision:** Managed Expo on the latest SDK at the time (58), runnable with `npx expo start`.
- **Why:** The reviewer runs it with no native build; with Sentry out, nothing needs native code.
- **Rejected:** An Expo dev build; bare React Native CLI.
- **Decided by and when:** **Lead rec. → owner**, Planning, 2026-12-31.
- **Evidence:** HLD §2 (Platform); commit `0bd2002`.
- **Status:** ✅

#### A-02 · Expo Router with `Stack.Protected` as the auth gate

- **Decision:** File routes under `app/`; signed-in and signed-out screens sit in two `Stack.Protected` groups.
- **Why:** The current Expo default; typed routes, deep links, no manual redirect logic.
- **Rejected:** React Navigation's static API.
- **Decided by and when:** **Lead rec. → owner**, Planning, 2026-12-31.
- **Evidence:** HLD §2 (Navigation), §8; `app/_layout.tsx`.
- **Status:** ✅

#### A-03 · Feature folders with layers inside, thin routes, `@/*` alias

- **Decision:** `src/features/{notices,auth,stats}` each keep `api/state/hooks/screens`; `app/` files only re-export; `@/*` maps to `src/*`.
- **Why:** Each parallel task owned a folder; extras can be deleted without touching the core.
- **Rejected:** Top-level layer folders.
- **Decided by and when:** **Lead rec. → owner**, Planning, 2026-12-31.
- **Evidence:** HLD §2 (Folder layout), §5; `tsconfig.json`.
- **Status:** ✅

#### A-04 · The mock sits behind a `NoticesApi` interface

- **Decision:** Three methods: `listNotices`, `getNotice`, `listNoticeRefs`. The app uses one singleton, `noticesApi`.
- **Why:** A real backend becomes one new factory and one changed line in `api/index.ts` (PRD §6: swappable).
- **Rejected:** Call the mock directly from hooks.
- **Decided by and when:** **PM requirement** (PRD §6) and **Lead rec. → owner**, Planning, 2026-12-31.
- **Evidence:** HLD §6.2; `NoticesApi.ts`, `api/index.ts`.
- **Status:** ✅

#### A-05 · The layer rules are enforced by ESLint

- **Decision:** Only `mockNoticesApi.ts` may import `notices.json`; UI (`app/`, `shared/ui`, `components/`, `screens/`, `*Screen.tsx`) may not import any `api/` folder.
- **Why:** A rule that a tool checks outlives a rule in a document.
- **Rejected:** Convention only.
- **Decided by and when:** **Lead rec. → owner**, Planning, 2026-12-31.
- **Evidence:** HLD §4; `eslint.config.js`; commit `0bd2002`.
- **Status:** ✅

#### A-06 · API calls emit events; the logger and metrics subscribe

- **Decision:** `withInstrumentation` wraps the API and emits `{op, durationMs, outcome, errorKind, meta}` on `apiEvents`.
- **Why:** New consumers subscribe; the API code never changes for them, and a faulty subscriber cannot break a request.
- **Rejected:** Put logging and counting inside the API.
- **Decided by and when:** **Lead rec. → owner**, Planning, 2026-12-31.
- **Evidence:** HLD §6.4; `api/instrument.ts`, `shared/events/`.
- **Status:** ✅

#### A-07 · Stay on Expo SDK 58; document the fallbacks (risk R-1)

- **Decision:** No downgrade. Fallbacks: install the SDK 58 Expo Go from expo.dev/go, or use the dev-build scripts; an EAS preview build is future work.
- **Why:** The store Expo Go only runs the latest SDK and was expected to move to 59 in early January 2027; real-user reach is set by Android `minSdk 24`, not the SDK.
- **Rejected:** Downgrade to SDK 57.
- **Decided by and when:** **Owner**, 2026-12-31.
- **Evidence:** tracker decisions 2026-12-31 and R-1; shared context §3; commit `872e438`; README "If the store Expo Go is newer than SDK 58".
- **Status:** ✅

#### A-08 · FlashList v2 instead of FlatList

- **Decision:** The list is a recycling `FlashList`.
- **Why:** No size estimates on the New Architecture; it meets the PRD's virtualization intent.
- **Rejected:** `FlatList`.
- **Decided by and when:** **Lead rec. → owner**, Planning, 2026-12-31.
- **Evidence:** HLD §2, §3; `NoticesListScreen.tsx`.
- **Status:** ✅

#### A-09 · NativeWind with a typed token file

- **Decision:** Tailwind class names, with the theme generated from `tokens.ts`.
- **Why:** Fast, consistent utility styling and one source of truth for colour and spacing.
- **Rejected:** `StyleSheet` plus tokens; Tamagui.
- **Decided by and when:** **Lead rec. → owner**, Planning, 2026-12-31.
- **Evidence:** HLD §2 (Styling); `tailwind.config.ts`.
- **Status:** ✅

#### A-10 · `expo-image` for pictures

- **Decision:** Used only in `NoticeImage`.
- **Why:** Caching, `onLoad`/`onError`, `contentFit`, a transition.
- **Rejected:** React Native `<Image>`.
- **Decided by and when:** **Lead rec. → owner**, Planning, 2026-12-31.
- **Evidence:** HLD §2 (Images); `NoticeImage.tsx`.
- **Status:** ✅

#### A-11 · `sonner-native` behind a thin `toast` wrapper

- **Decision:** Screens call `toast.success/error/info` from `shared/ui/toast.ts`.
- **Why:** Undo and Retry actions; screens depend on our API, and the wrapper adds the accessibility announcements.
- **Rejected:** A custom toast.
- **Decided by and when:** **Lead rec. → owner**, Planning, 2026-12-31.
- **Evidence:** HLD §2 (Toasts); `shared/ui/toast.ts`.
- **Status:** ✅

#### A-12 · The React Compiler stays on

- **Decision:** `experiments.reactCompiler: true`. The cost is the `use…` naming rule (see S-06).
- **Why:** Automatic memoisation; turning it off would hide, not fix, the naming issue.
- **Rejected:** Turn the compiler off after B-1.
- **Decided by and when:** **Lead rec. → owner**, 2026-12-31.
- **Evidence:** tracker decisions 2026-12-31 ("the React Compiler stays on"); `app.json`.
- **Status:** ✅

#### A-13 · The login logic lives in `auth/hooks/`, not `auth/api/`

- **Decision:** `useLoginFlow` is a hook the screen calls; the screen never imports `api/`.
- **Why:** The lint rule forbids screens from importing `api/`; no `auth/hooks/` existed, so a change request added the folder.
- **Rejected:** Put the hook in `auth/api/`.
- **Decided by and when:** **Found / necessity** (CR-T3-1), ratified by the lead 2027-01-01.
- **Evidence:** tracker CR-T3-1; commit `66a4cca`.
- **Status:** ✅

#### A-14 · Pull-to-refresh is out of band, not `refetch()`

- **Decision:** `refresh()` calls `listNotices({cursor: null})` directly, then `setQueryData` with page 1 only.
- **Why:** `refetch()` re-requests every loaded page and would replace the list on failure; the PRD wants a reset to page 1 and the old list kept if it fails.
- **Rejected:** `query.refetch()`.
- **Decided by and when:** **Lead rec. → owner**, Planning, 2026-12-31.
- **Evidence:** HLD §7.3; `useNoticesFeed.ts`; PR #2.
- **Status:** ✅

#### A-15 · Detail is seeded from the list cache

- **Decision:** `findCachedNotice` supplies `initialData`; `initialDataUpdatedAt` is the newest feed update time. A cold deep link fetches by id. If the route has no history, Back goes to `/`.
- **Why:** Opening from the list is instant and request-free; a failed background refetch keeps the cached copy; a deep link cannot dead-end.
- **Rejected:** Always fetch by id; a plain `router.back()`.
- **Decided by and when:** **Owner**, answering the T3 task session (questions 1 and 3), 2026-12-31.
- **Evidence:** T3 inbox decisions; `useNotice.ts`, `NoticeDetailScreen.tsx`; commit `66a4cca`.
- **Status:** ✅

#### A-16 · A custom, fixed in-screen header on the list

- **Decision:** The stock header is hidden on the list; a large "Notices" title, the badge and two icon buttons sit above fixed chips. Only the rows scroll.
- **Why:** A fixed header is calm and predictable; a collapsing one was judged fussy.
- **Rejected:** A collapsing header; the stock header.
- **Decided by and when:** **Owner**, T5 planning, 2027-01-01.
- **Evidence:** shared context §9; `ListHeader.tsx`; PR #5.
- **Status:** ✅

#### A-17 · `@gorhom/bottom-sheet` for the More actions sheet

- **Decision:** A modal sheet (swipe, tap outside, own `BackHandler`), with a Jest stand-in.
- **Why:** Built on the Reanimated and gesture-handler already installed; handles safe areas on both platforms.
- **Rejected:** `@expo/ui` sheet (no Expo Go parity guarantee); a hand-rolled `Modal`.
- **Decided by and when:** **Lead rec. → owner**, T6 planning, 2027-01-01.
- **Evidence:** HLD §2 (Bottom sheet); PR #9; `jest.bottom-sheet-mock.tsx`.
- **Status:** ✅

#### A-18 · Icons from `@expo/vector-icons` (Ionicons, outline)

- **Decision:** One family, decorative, hidden from screen readers.
- **Why:** Ships with Expo; no extra native code.
- **Rejected:** `expo-symbols` (iOS only); custom SVGs.
- **Decided by and when:** **Owner**, T5 planning, 2027-01-01.
- **Evidence:** HLD §2 (Icons); `shared/ui/Icon.tsx`; PR #5.
- **Status:** ✅

#### A-19 · Dev-build scripts and committed app ids

- **Decision:** `npm run ios:native` / `android:native`; `ca.melyn.notices` is committed as the bundle id and package; `ios/` and `android/` are gitignored.
- **Why:** A path that needs no store Expo Go (risk R-1); committing the ids stops every native run from dirtying `app.json`.
- **Rejected:** Leave the ids ephemeral.
- **Decided by and when:** **Owner**, 2026-12-31.
- **Evidence:** commits `872e438`, `64abc6b`; tracker decisions 2026-12-31.
- **Status:** ✅

### D. State and persistence

#### S-01 · TanStack Query v5 with a persisted cache

- **Decision:** Feeds, notice-by-id and refs are queries; `PersistQueryClientProvider` writes them to AsyncStorage.
- **Why:** Paging, refresh, error states and an offline cache in one standard tool.
- **Rejected:** RTK Query; a hand-rolled reducer.
- **Decided by and when:** **Lead rec. → owner**, Planning, 2026-12-31.
- **Evidence:** HLD §2 (Server state); `shared/query/`.
- **Status:** ✅

#### S-02 · Zustand, one store per concern

- **Decision:** Session, read state, dev settings, metrics, feed health.
- **Why:** Tiny API; selector subscriptions keep re-renders local.
- **Rejected:** Context plus `useReducer`; Jotai.
- **Decided by and when:** **Lead rec. → owner**, Planning, 2026-12-31.
- **Evidence:** HLD §2 (Client state), §7.6.
- **Status:** ✅

#### S-03 · AsyncStorage for data, SecureStore for the session

- **Decision:** Read state, query cache and dev settings in AsyncStorage; the session in SecureStore.
- **Why:** De-facto standard with first-class Zustand and TanStack adapters; the session is the only sensitive item.
- **Rejected:** `expo-sqlite`; MMKV (not in Expo Go).
- **Decided by and when:** **Lead rec. → owner**, Planning, 2026-12-31.
- **Evidence:** HLD §2 (Storage); `shared/storage/`.
- **Status:** ✅

#### S-04 · Query client defaults

- **Decision:** `networkMode: 'always'`, `retry: false`, `staleTime` 30 s, `gcTime` = persister `maxAge` = 7 days.
- **Why:** The mock never uses the network so queries must not pause as offline; every failure should land in a visible state with an explicit Retry; a persisted query must not be garbage-collected; 7 days is a generous offline window.
- **Rejected:** Default retries; a shorter cache.
- **Decided by and when:** **Lead rec. → owner**, Planning, 2026-12-31.
- **Evidence:** HLD §7.1; `shared/query/queryClient.ts`.
- **Status:** ✅

#### S-05 · The user id is part of every query key

- **Decision:** `['notices', userId, category]`, `['notice', userId, id]`, `['notice-refs', userId]`.
- **Why:** Caches are isolated per user without separate storage files.
- **Rejected:** One cache per device.
- **Decided by and when:** **Lead rec. → owner**, Planning, 2026-12-31.
- **Evidence:** HLD §7.2; `state/queryKeys.ts`.
- **Status:** ✅

#### S-06 · Zustand stores are named `use…`, enforced by lint

- **Decision:** `useSessionStore`, `useReadStore`, `useDevSettingsStore`, and a lint rule that fails any `create(...)` bound to another name.
- **Why:** The React Compiler only treats `use…` calls as hooks, so a store called `sessionStore` was cached and crashed the app on launch (B-1). Jest does not run the compiler, so only lint can guard it.
- **Rejected:** Turn the compiler off; rely on review.
- **Decided by and when:** **Found / necessity**, B-1, 2026-12-31.
- **Evidence:** commit `81a5e42`; tracker B-1; `eslint.config.js` (`ZUSTAND_STORE_NAMING`).
- **Status:** ✅

#### S-07 · Persist any notices query that has data

- **Decision:** `shouldDehydrateQuery` is `data !== undefined && isPersistableNoticeKey(key)`.
- **Why:** A failed refetch flips status to `error` but keeps the data; gating on success dropped the feed from disk and lost the offline experience after a restart (B-2).
- **Rejected:** Persist only `status === 'success'`.
- **Decided by and when:** **Found / necessity**, B-2, 2026-12-31.
- **Evidence:** commit `81a5e42`; tracker B-2; `persister.test.ts`.
- **Status:** ✅

#### S-08 · Each row reads its own read flag

- **Decision:** `useIsRead(id)` subscribes to one boolean.
- **Why:** Marking one notice read re-renders one row, not the list (PRD §6 performance).
- **Rejected:** Pass the whole read map down.
- **Decided by and when:** **Lead rec. → owner**, Planning, 2026-12-31.
- **Evidence:** HLD §7.6, §12; `readStore.ts`.
- **Status:** ✅

#### S-09 · The splash waits for all persisted state

- **Decision:** `ready = !isRestoring && sessionHydrated && readHydrated && devHydrated`; until then the navigator renders nothing.
- **Why:** No unread flash and no login flash for a signed-in user on launch.
- **Rejected:** Render immediately and patch up.
- **Decided by and when:** **Lead rec. → owner**, Planning, 2026-12-31.
- **Evidence:** HLD §7.6; `app/_layout.tsx` (`RootNavigator`).
- **Status:** ✅

#### S-10 · Versioned storage keys and a cache buster

- **Decision:** `melyn.session.v1`, `melyn.read.v1`, `melyn.dev.v1`, `melyn.query.v1`, and `QUERY_CACHE_BUSTER = 'v1-schema1'`.
- **Why:** A shape change can bump the version instead of rehydrating an incompatible payload.
- **Rejected:** Unversioned keys.
- **Decided by and when:** **Lead rec. → owner**, Planning, 2026-12-31.
- **Evidence:** HLD §6.6, §14; `shared/storage/keys.ts`.
- **Status:** ✅

#### S-11 · `markManyRead` returns only the ids it newly marked

- **Decision:** Undo calls `unmarkMany(userId, newlyMarked)`.
- **Why:** Undo must restore only what this action changed, not notices the user had already read.
- **Rejected:** Snapshot and restore the whole map.
- **Decided by and when:** **PM requirement** (PRD F8) implemented as a **Lead rec. → owner** contract, Planning, 2026-12-31.
- **Evidence:** HLD §7.7; `readStore.ts`; test "Undo restores only what this action changed".
- **Status:** ✅

#### S-12 · Logout clears only the session

- **Decision:** `signOut` sets the session to `null`; read state and the query cache stay, keyed per user.
- **Why:** Signing back in restores your read state (PRD F6).
- **Rejected:** Wipe everything on logout.
- **Decided by and when:** **PM requirement** (PRD F6), Planning, 2026-12-31.
- **Evidence:** PRD F6; `sessionStore.ts`.
- **Status:** ✅

#### S-13 · Per-feed success and failure times live in a small in-memory store

- **Decision:** `useFeedHealthStore` records the last success and last failure per `userId:category`.
- **Why:** React Query cannot tell a load-more failure from a page-1 failure, and refresh bypasses it entirely. The store resets on restart, which is fine because it is recomputed at the next fetch.
- **Rejected:** Derive staleness from the query state alone; persist the times.
- **Decided by and when:** **Lead rec. → owner** (designed by the T2 task session, accepted at review), 2027-01-01.
- **Evidence:** PR #2 `386f5ff`; `list/state/feedHealthStore.ts`, `list/lib/staleRule.ts`.
- **Status:** ✅

#### S-14 · `findCachedNotice` skips caches that are not infinite lists

- **Decision:** The detail lookup only scans `InfiniteData`; the T1 placeholder list was switched to `useInfiniteQuery`.
- **Why:** Opening a detail crashed in `findCachedNotice` because a placeholder cache had a different shape (B-4).
- **Rejected:** Assume every cache has `pages`.
- **Decided by and when:** **Found / necessity**, B-4, 2026-12-31.
- **Evidence:** commit `872e438`; tracker B-4; `findCachedNotice.test.ts`.
- **Status:** ✅

#### S-15 · Metrics and the failure switch: memory vs persisted

- **Decision:** Metrics are in memory and session-local; the "Simulate failures" setting is persisted.
- **Why:** A session counter needs no disk; a developer switch should survive a restart.
- **Rejected:** Persist metric history.
- **Decided by and when:** **Owner** (metrics), **Lead rec. → owner** (switch), Planning, 2026-12-31.
- **Evidence:** HLD §2 (Stats metrics), §7.6; `metricsStore.ts`, `devSettingsStore.ts`.
- **Status:** ✅

### E. Offline and stale data

#### O-01 · Stale = a failure after the last success, per feed

- **Decision:** `isStale = hasData && lastFailureAt > max(lastSuccessAt, dataUpdatedAt)`, tracked per `userId:category`.
- **Why:** Shows saved notices with a clear banner when the latest request failed, and clears on the next success.
- **Rejected:** A single global flag; NetInfo.
- **Decided by and when:** **PM requirement** (PRD F4) and **Lead rec. → owner**, Planning, 2026-12-31.
- **Evidence:** PRD F4; HLD §7.4; `staleRule.ts`; `staleRule.test.ts`.
- **Status:** ✅

#### O-02 · The cache's own update time counts as a success

- **Decision:** `dataUpdatedAt` is included in the comparison.
- **Why:** A feed restored from disk on launch has no success recorded this session; without this it would not go stale when its first refetch fails.
- **Rejected:** Only session-recorded successes.
- **Decided by and when:** **Found / necessity**, during T2 (PR #2), 2027-01-01.
- **Evidence:** PR #2; T2 inbox; test "a persisted feed that fails its launch refetch goes stale".
- **Status:** ✅

#### O-03 · A load-more failure shows a footer error, not the banner

- **Decision:** Existing items stay; an inline "Couldn't load more" + Retry appears; no stale banner.
- **Why:** The pages already loaded are fresh, so calling them stale would mislead.
- **Rejected:** Raise the banner on any failure.
- **Decided by and when:** **PM requirement** (PRD F1), Planning, 2026-12-31.
- **Evidence:** PRD F1; `ListFooter.tsx`; test "a load-more failure alone does not raise the banner".
- **Status:** ✅

#### O-04 · No data and a failure is a full-screen error

- **Decision:** "Couldn't load notices" + Try again, never an empty list.
- **Why:** An empty list reads as "no notices".
- **Rejected:** Show the empty state.
- **Decided by and when:** **PM requirement** (PRD F4), Planning, 2026-12-31.
- **Evidence:** PRD F4; `NoticesListScreen.tsx`; test "shows a full-screen error with Retry".
- **Status:** ✅

#### O-05 · One persisted cache per filter

- **Decision:** Each category is its own query and its own persisted entry.
- **Why:** Switching filters offline still shows saved data for any filter loaded before.
- **Rejected:** A single cache; "All" only with a local filter.
- **Decided by and when:** **Lead rec. → owner**, Planning, 2026-12-31.
- **Evidence:** HLD §2 (Offline cache); `noticeKeys.feed`.
- **Status:** ✅

#### O-06 · Request failure is the offline signal; no NetInfo

- **Decision:** The app reacts to failed requests only.
- **Why:** The PRD says the design must work with request failure alone; the mock has no real network.
- **Rejected:** An extra "You're offline" indicator (README proposal).
- **Decided by and when:** **PM requirement** (PRD F4), Planning, 2026-12-31.
- **Evidence:** PRD F4; HLD §7.4; README §4.
- **Status:** ✅ (NetInfo indicator 🟡)

#### O-07 · A failed refresh keeps the list and offers Retry

- **Decision:** A toast "Couldn't refresh" + Retry; the list stays; the banner appears.
- **Why:** Never replace good data with an error.
- **Rejected:** Clear the list on failure.
- **Decided by and when:** **PM requirement** (PRD F1), Planning, 2026-12-31.
- **Evidence:** PRD F1; `useNoticesFeed.refresh`; test "goes stale when a refresh fails, keeps the list".
- **Status:** ✅

#### O-08 · No automatic retries

- **Decision:** `retry: false`; every failure is visible and has a Retry.
- **Why:** The 1-in-5 failures stay observable and every state can be demonstrated.
- **Rejected:** Exponential backoff (README: a real policy is needed with a real API).
- **Decided by and when:** **Lead rec. → owner**, Planning, 2026-12-31.
- **Evidence:** HLD §7.1; `queryClient.ts`; README §3.
- **Status:** ✅

#### O-09 · Detail keeps a cached copy when its refetch fails

- **Decision:** `isError && !notice` is the only error branch; a cached notice with a failed refresh still renders.
- **Why:** Avoid flashing an error over content the user is reading.
- **Rejected:** Show an error on any failure.
- **Decided by and when:** **Owner**, answering the T3 task session, 2026-12-31.
- **Evidence:** `NoticeDetailScreen.tsx`; `useNotice.ts`; T3 inbox.
- **Status:** ✅

### F. Auth and privacy

#### U-01 · `userId` is a salted SHA-256 of the E.164 phone

- **Decision:** `sha256('melyn-mock-v1:' + E.164)` as hex, via `expo-crypto`.
- **Why:** Deterministic, so read state survives logout and login, and the phone itself is never used as a key.
- **Rejected:** A random id mapped per phone; the phone as key.
- **Decided by and when:** **Owner** (locked decision), Planning, 2026-12-31.
- **Evidence:** shared context §3; HLD §2 (User id); `auth/api/userId.ts`.
- **Status:** ✅

#### U-02 · The session holds the hashed id and the last four digits only

- **Decision:** `{ userId, phoneLast4, signedInAt }` in SecureStore.
- **Why:** Minimal data on device (PRD §6 privacy).
- **Rejected:** Store the phone.
- **Decided by and when:** **PM requirement** (PRD F6, §6), Planning, 2026-12-31.
- **Evidence:** `auth/state/sessionStore.ts`; HLD §6.6.
- **Status:** ✅

#### U-03 · The phone number is never logged, persisted or used as a key

- **Decision:** It lives only in the login hook's memory; the logger also redacts `phone`, `otp`, `code`, `e164`.
- **Why:** Privacy (PRD F6, F7); redaction is a backstop.
- **Rejected:** Trust callers alone.
- **Decided by and when:** **PM requirement** (PRD F6/F7), Planning, 2026-12-31.
- **Evidence:** `shared/logger/redact.ts`; `redact.test.ts`; README Conventions.
- **Status:** ✅

#### U-04 · Mock timing: 600 ms send, 30 s resend

- **Decision:** `requestOtp` waits 600 ms and returns `resendAvailableAt = now + 30 s`; the UI counts down.
- **Why:** Feels like a real send and shows a cooldown state.
- **Rejected:** No cooldown.
- **Decided by and when:** **Lead rec. → owner**, Planning, 2026-12-31.
- **Evidence:** HLD §2; `mockAuth.ts`; `mockAuth.test.ts`.
- **Status:** ✅

#### U-05 · Login actions never reject; errors show inline and are logged without PII

- **Decision:** `sendCode`, `resend` and `verifyCode` catch everything and show "Something went wrong. Please try again." in the current step's field; the log has only the error class name.
- **Why:** An unexpected error (for example a crypto failure) caused an unhandled rejection with no feedback (F-3; PRD §6 reliability).
- **Rejected:** Let errors propagate.
- **Decided by and when:** **Found / necessity** (F-3), plan approved by the **Owner**, 2027-01-01.
- **Evidence:** PR #4 `3799631`; `useLoginFlow.test.ts`.
- **Status:** ✅

#### U-06 · The phone mask drops a leading country code

- **Decision:** A pasted or autofilled `+1 (604) 555-0123` displays `(604) 555-0123`.
- **Why:** The mask took the first 10 digits and showed `(160) 455-5012` (F-2).
- **Rejected:** Reject 11-digit input.
- **Decided by and when:** **Found / necessity** (F-2), 2027-01-01.
- **Evidence:** PR #4; `phone.test.ts`.
- **Status:** ✅

#### U-07 · The phone field stores at most 10 digits

- **Decision:** `setPhone` stores `formatPhoneMask(input)`, so what is shown is what is validated.
- **Why:** An 11th digit was hidden by the mask but still counted, so a valid-looking number was rejected.
- **Rejected:** Limit with `maxLength` only.
- **Decided by and when:** **Found / necessity**, found during the iOS alignment fix, 2027-01-02.
- **Evidence:** PR #16 `89a1b50`; `useLoginFlow.test.ts` ("ignores digits typed past the tenth").
- **Status:** ✅

#### U-08 · The hashed id is a known limit, accepted for the mock

- **Decision:** A salted hash of a 10-digit number is brute-forceable, so it is an on-device key only. A real backend issues opaque ids.
- **Why:** The app needs a stable per-user key with no backend.
- **Rejected:** A server-issued id (needs a server).
- **Decided by and when:** **Owner**, Planning, 2026-12-31 (documented in the README).
- **Evidence:** HLD §12, §14; `userId.ts` comment; README §3.
- **Status:** ✅ accepted · 🟡 fix needs a backend

### G. UI system

#### V-01 · The palette: warm proposal, then the PM's teal set

- **Decision:** Today's palette: page `#F7F8F6`, teal `#087C75`, text `#202522`, one red for emergency, a muted expired surface. All colours live in `tokens.ts` and feed Tailwind.
- **Why:** CR-003 is the PM's definitive palette; every text pair was contrast-checked at 4.5:1 or better.
- **Rejected:** CR-001's warm proposal (`#FAF7F2`, river teal `#1E6B66`, amber accent); per-screen colours.
- **Decided by and when:** **PM requirement** (CR-001, then CR-003), 2027-01-01 (♻️ CR-003 replaces CR-001's palette; see chain J).
- **Evidence:** CR-001 §4; CR-003; PR #5, PR #9; `tokens.ts`; DESIGN.md.
- **Status:** ✅

#### V-02 · The platform system font, weights only

- **Decision:** SF Pro on iOS, Roboto on Android; no `fontFamily` anywhere; weights 400/500/600/700 through `font-*` utilities.
- **Why:** Native feel, nothing to load, follows the OS text size, and "semibold" is a real 600.
- **Rejected:** Atkinson Hyperlegible (CR-001 §9; shipped with only 400 and 700, so semibold rendered as bold); Roboto on both platforms.
- **Decided by and when:** **Owner**, 2027-01-01 (♻️ replaces Atkinson Hyperlegible; see chain A).
- **Evidence:** PR #8 `dbf6c8a`; `tokens.ts`; `tailwind.config.ts`.
- **Status:** ✅

#### V-03 · The "High priority" badge on every high-priority notice

- **Decision:** Alert icon + label. Neutral colours normally, red on emergency, Expired-label colours on expired notices. Detail uses the same badge.
- **Why:** Priority must be clear without colour; the colour only reinforces emergency.
- **Rejected:** An amber accent tag and tint (T5); red on every priority notice; a left accent border.
- **Decided by and when:** **Owner**, review rounds 2–6 on PR #9, 2027-01-01 (♻️ amber → red → neutral; see chain C).
- **Evidence:** PR #9; `PriorityBadge.tsx`; `PriorityBadge.test.tsx`; T6 inbox.
- **Status:** ✅

#### V-04 · Header: the title, the badge, a three-dot menu and a gear

- **Decision:** The two text links "Stats" and "Log out" became two 44 pt icon buttons.
- **Why:** Cleaner header; the destructive action moved off it; one place for future actions.
- **Rejected:** Keep the text links; a header menu.
- **Decided by and when:** **PM requirement** (CR-002 §3.1), 2027-01-01.
- **Evidence:** CR-002; PR #9; `HeaderActions.tsx`; `HeaderActions.test.tsx`.
- **Status:** ✅

#### V-05 · The More actions sheet design

- **Decision:** White, 24 px top corners, a centred title and hairline, one full-width **Mark all as read** button, no unread count; the only extra line is the disabled reason ("Nothing unread in {category}").
- **Why:** A system-style sheet; the count is already in the badge, so the sheet stays quiet.
- **Rejected:** A list row with a count; a popover menu.
- **Decided by and when:** **PM requirement** (CR-002 §3.2) refined by **Owner**, review rounds 3–4, 2027-01-01.
- **Evidence:** PR #9; `MoreActionsSheet.tsx`; `MoreActionsSheet.test.tsx`.
- **Status:** ✅

#### V-06 · The detail image is an inset card with four rounded corners

- **Decision:** 20 pt gutters, the same radius as list cards (14), in a reserved 2:1 box; the loading, failed and skeleton states share the shape.
- **Why:** Matches the card language of the list and avoids a jarring edge-to-edge image.
- **Rejected:** CR-001 §5.2's full-width image with rounded bottom corners.
- **Decided by and when:** **Owner**, T5 follow-up, 2027-01-01 (♻️ replaces CR-001 §5.2).
- **Evidence:** PR #5; `NoticeImage.tsx`; shared context §9.
- **Status:** ✅

#### V-07 · A shimmer while the detail image loads

- **Decision:** The shared skeleton pulse runs over the image box until `onLoad` or `onError`, and stays still under Reduce Motion.
- **Why:** Shows that something is coming without a layout jump.
- **Rejected:** A blank grey box.
- **Decided by and when:** **Owner** (added scope), 2027-01-01.
- **Evidence:** PR #5; `NoticeImage.tsx`; tests "shimmers the image box while loading".
- **Status:** ✅

#### V-08 · A compact one-row toast with a text action

- **Decision:** A charcoal row, the message on the left and a 44 pt text action (Undo / Retry) on the right; no success tick; copy "N marked as read".
- **Why:** Less screen taken, and the action stays reachable.
- **Rejected:** A two-line toast with a button; a success icon.
- **Decided by and when:** **PM requirement** (CR-002 §3.6) and **Owner**, 2027-01-01.
- **Evidence:** PR #9; `app/_layout.tsx` (`TOASTER_PROPS`); `useMarkAllRead.ts`.
- **Status:** ✅

#### V-09 · A category pill with an icon and label on every card

- **Decision:** Ionicons outline icon + text (calendar, wrench, warning, archive). Event wears the Service colours; General is an outline pill; all are neutral on expired cards.
- **Why:** Category must not depend on colour, and Event/Service share one tint.
- **Rejected:** Category by tint only; separate Event colours.
- **Decided by and when:** **PM requirement** (CR-003), **Owner** (Event uses Service colours, round 7), 2027-01-01.
- **Evidence:** PR #9; `CategoryPill.tsx`; DESIGN.md.
- **Status:** ✅

#### V-10 · Filter chips: white pills, teal border, teal when selected

- **Decision:** 36 pt tall with `hitSlop` for a 44 pt target; the selected chip fills teal (dark teal while pressed); the unread count is a quiet number inside, hidden at 0.
- **Why:** Clear selection without a red notification badge on every chip.
- **Rejected:** Red count badges; 44 pt visible chips.
- **Decided by and when:** **PM requirement** (CR-001/002/003) refined by **Owner**, 2027-01-01.
- **Evidence:** PR #5, PR #9; `CategoryChips.tsx`; `CategoryChips.test.tsx`.
- **Status:** ✅

#### V-11 · Settings: cards, a teal Reset button, a light-red Log out

- **Decision:** Cards with a subtle border and a light shadow; Reset metrics is a primary teal button; Log out is `dangerSoft` (very light red with a slight red border).
- **Why:** Log out is quiet but recognisably a warning, not an alarm.
- **Rejected:** A solid red Log out; a text link.
- **Decided by and when:** **Owner**, review rounds 3–5 on PR #9, 2027-01-01.
- **Evidence:** PR #9; `Button.tsx` (`dangerSoft`, `shadow`); `StatsScreen.tsx`.
- **Status:** ✅

#### V-12 · Login styling and the phone placeholder

- **Decision:** A white "+1" box and teal-bordered inputs, the MOCK hint on the light teal-green tint, and the placeholder reads "Phone number" in the `muted` colour.
- **Why:** A sample number in the placeholder looked like an entered value on iOS; `muted` keeps 4.5:1.
- **Rejected:** A sample-number placeholder.
- **Decided by and when:** **Owner** (teal inputs, 2027-01-01) and lead follow-up F-10 (PR #7).
- **Evidence:** PR #7 `4e763be`; PR #9; `LoginScreen.tsx`.
- **Status:** ✅

#### V-13 · A custom 48 pt back button on the detail screen

- **Decision:** `BackButton` replaces the stock one on a solid page-coloured header.
- **Why:** A large, identical target on iOS and Android (no glass or blur).
- **Rejected:** The stock back button.
- **Decided by and when:** **Owner** (plan approved), T5, 2027-01-01.
- **Evidence:** T5 inbox; `BackButton.tsx`; `app/_layout.tsx`.
- **Status:** ✅

#### V-14 · Expired cards: muted surface, a clock label, no teal text

- **Decision:** A muted surface, a compact "Expired" label with a clock icon, `expiredText` for secondary text, grey dot.
- **Why:** Teal text on that surface measured 4.4:1 (under the 4.5:1 target).
- **Rejected:** Teal secondary text.
- **Decided by and when:** **Found / necessity** (contrast check) within **PM requirement** (CR-003), 2027-01-01.
- **Evidence:** HLD §12 (contrast); DESIGN.md; `NoticeRow.tsx`.
- **Status:** ✅

#### V-15 · One token file, and a lint rule against colour literals

- **Decision:** `src/shared/theme/tokens.ts` is the only place for colours, type, spacing, radii, shadow and motion; ESLint bans hex, `rgb()` and `hsl()` elsewhere (tests excluded).
- **Why:** A single place to change when real brand colours arrive; the rule stops drift.
- **Rejected:** Per-screen colours.
- **Decided by and when:** **PM requirement** (CR-001 §7.2), **Owner** approved at T5 planning, 2027-01-01.
- **Evidence:** PR #5; `eslint.config.js` (`NO_COLOR_LITERALS`).
- **Status:** ✅

#### V-16 · A solid header; no glass, blur or gradients

- **Decision:** The stack header is `colors.bg`, no shadow, identical on both platforms; the design avoids glow and gradients.
- **Why:** Same look on iOS and Android and none of the usual "AI-design" tells. Emergency is the only saturated treatment.
- **Rejected:** Blurred or glass headers.
- **Decided by and when:** **PM requirement** (CR-001 §9, PRODUCT.md), 2027-01-01.
- **Evidence:** CR-001 §9; PRODUCT.md; `app/_layout.tsx`.
- **Status:** ✅

#### V-17 · The title and badge cap OS font scaling at 1.6×

- **Decision:** `maxFontSizeMultiplier` 1.6 on the "Notices" title and the unread badge.
- **Why:** At iOS accessibility sizes the title broke mid-word.
- **Rejected:** No cap.
- **Decided by and when:** **Found / necessity**, T6 verification, 2027-01-01.
- **Evidence:** T6 inbox; `ListHeader.tsx`, `UnreadBadge.tsx`.
- **Status:** ✅

### H. Accessibility

#### X-01 · Each row has one spoken label

- **Decision:** "High priority, unread, Emergency: {title}, {date}, expired" on a `role=button` element.
- **Why:** A screen-reader user hears priority, read state, category and date in one swipe.
- **Rejected:** Let the screen reader read the children.
- **Decided by and when:** **PM requirement** (PRD §6), Planning, 2026-12-31.
- **Evidence:** PRD §6; HLD §12; `noticeRowLabel`.
- **Status:** ✅

#### X-02 · Meaning is never colour alone

- **Decision:** Priority, read, expired and category always have an icon, label, dot or weight as well.
- **Why:** Colour-blind and low-vision users.
- **Rejected:** Colour-coded states.
- **Decided by and when:** **PM requirement** (PRD §6, CR-001 §6), Planning, 2026-12-31.
- **Evidence:** PRODUCT.md principle 4; `PriorityBadge`, `CategoryPill`, `Tag`.
- **Status:** ✅

#### X-03 · 44 pt touch targets through a token

- **Decision:** `spacing.touch = 44` as `min-h-touch min-w-touch`; chips get `hitSlop`.
- **Why:** WCAG and platform guidance.
- **Rejected:** Ad hoc sizes.
- **Decided by and when:** **PM requirement** (PRD §6), Planning, 2026-12-31.
- **Evidence:** `tokens.ts`; README Conventions.
- **Status:** ✅

#### X-04 · Chips are `tab`s inside a `tablist`

- **Decision:** Each chip has `accessibilityRole="tab"` and `selected` state.
- **Why:** The container was a `tablist` but the chips were buttons (CR-T4-3 / F-6).
- **Rejected:** Leave as buttons.
- **Decided by and when:** **Found / necessity** (T4 audit), fixed in PR #4, 2027-01-01.
- **Evidence:** PR #3; PR #4; `CategoryChips.tsx`.
- **Status:** ✅

#### X-05 · Toasts are announced

- **Decision:** `AccessibilityInfo.announceForAccessibility("{message}. {Action} available")` on every toast.
- **Why:** The sonner toast was silent for screen readers (F-7).
- **Rejected:** A persistent in-screen Undo control.
- **Decided by and when:** **Found / necessity** (F-7), 2027-01-01.
- **Evidence:** PR #4; `toast.ts`; `toast.test.ts`.
- **Status:** ✅

#### X-06 · The toast positioner gets real height

- **Decision:** `positionerStyle: { height: 240 }` on `<Toaster/>`.
- **Why:** The library's positioner is 0 pt tall (children are absolutely positioned), so Android left the toast and its action out of the accessibility tree (CR-FIX-1).
- **Rejected:** Patch the library; remove the action.
- **Decided by and when:** **Found / necessity** (CR-FIX-1), **Owner** sent it to T5, 2027-01-01.
- **Evidence:** PR #5 `90e5ff5`; `app/_layout.tsx` (`TOAST_AREA_HEIGHT`).
- **Status:** ✅

#### X-07 · Toasts fade instead of sliding

- **Decision:** `FadeIn` / `FadeOut` with token durations; none under Reduce Motion.
- **Why:** A slide moved the toast visually without updating Android's accessibility bounds, so TalkBack's focus sat about 100 pt from the drawn Undo button (F-8).
- **Rejected:** Keep the default slide.
- **Decided by and when:** **Found / necessity** (F-8), lead-authored, 2027-01-01.
- **Evidence:** PR #7 `4e763be`; `FADE_TOAST_ANIMATION`.
- **Status:** ✅

#### X-08 · Action toasts stay 10 s with a screen reader

- **Decision:** `SCREEN_READER_ACTION_DURATION_MS = 10_000`, used when a screen reader is on and no explicit duration is given.
- **Why:** Users need time to find and activate Undo.
- **Rejected:** The library default.
- **Decided by and when:** **Owner** (T5 CR-FIX-1 plan), 2027-01-01.
- **Evidence:** PR #5; `toast.ts`; `toast.test.ts`.
- **Status:** ✅

#### X-09 · The sheet is announced, modal, closes on back, and returns focus

- **Decision:** Announces "More actions"; `accessibilityViewIsModal`; its own `BackHandler`; focus goes back to the three-dot button.
- **Why:** A bottom sheet otherwise traps or loses screen-reader focus, and the library has no hardware-back handling.
- **Rejected:** Rely on library defaults.
- **Decided by and when:** **PM requirement** (CR-002 §4), 2027-01-01.
- **Evidence:** PR #9; `MoreActionsSheet.tsx`, `NoticesListScreen.tsx`.
- **Status:** ✅

#### X-10 · Decorative elements are hidden from screen readers

- **Decision:** `Icon` is always hidden; the native `Switch` on Settings is hidden on both platforms; skeletons expose one "Loading" element.
- **Why:** Avoid double announcements (the switch had been announced twice on iOS).
- **Rejected:** Leave them in the tree.
- **Decided by and when:** **Found / necessity** (T4 audit), PR #3, 2027-01-01.
- **Evidence:** PR #3; `Icon.tsx`, `Skeleton.tsx`, `StatsScreen.tsx`.
- **Status:** ✅

#### X-11 · Text pairs at 4.5:1 or better

- **Decision:** Checked in DESIGN.md; the placeholder colour stays `muted` (4.5:1).
- **Why:** WCAG AA for text.
- **Rejected:** Lighter placeholders; teal text on expired.
- **Decided by and when:** **PM requirement** (CR-001 §6), 2027-01-01.
- **Evidence:** DESIGN.md contrast table; HLD §12; PR #7.
- **Status:** ✅

#### X-12 · Layouts hold at large text sizes

- **Decision:** No fixed heights on text; chips and buttons use `min-h`; checked at Android `font_scale` 2.0 and iOS AX sizes.
- **Why:** PRD §6 asks for dynamic type.
- **Rejected:** Fixed-height rows.
- **Decided by and when:** **PM requirement** (PRD §6), verified in T6, 2027-01-01.
- **Evidence:** T6 inbox; TRACKER T6 review log (2.0× text).
- **Status:** ✅

#### X-13 · Login errors use `alert` and a live region

- **Decision:** Inline errors have `accessibilityRole="alert"` (iOS) and `accessibilityLiveRegion="polite"` (Android).
- **Why:** The live region is Android-only, so VoiceOver did not announce the error (CR-T4-2 / F-5).
- **Rejected:** Live region only.
- **Decided by and when:** **Found / necessity** (T4 audit), PR #4, 2027-01-01.
- **Evidence:** PR #4; `LoginScreen.tsx` (`InlineError`).
- **Status:** ✅

#### X-14 · Undo was kept, not removed, when it proved hard to reach

- **Decision:** The toast was fixed instead of dropping Undo.
- **Why:** PRD F8 and acceptance criterion 9 require Undo.
- **Rejected:** Remove Undo; a persistent control in the list screen.
- **Decided by and when:** **Owner**, when CR-FIX-1 was routed to T5, 2027-01-01.
- **Evidence:** tracker CR-FIX-1; shared context §9.
- **Status:** ✅

### I. Motion

#### M-01 · Reanimated 4, ease-out only, durations from the CR

- **Decision:** Press 0.98 over 120 ms, chip 180, read 200, entrance 240 with a 40 ms stagger, skeleton pulse 1400; no bounce or elastic.
- **Why:** Motion confirms actions; it does not decorate. Reanimated was already installed.
- **Rejected:** Layout-animation defaults; haptics (deferred).
- **Decided by and when:** **PM requirement** (CR-001 §5.5) and **Owner**, 2027-01-01.
- **Evidence:** PR #5; `tokens.ts` (`motion`); DESIGN.md Motion.
- **Status:** ✅

#### M-02 · The entrance plays for the first screenful only

- **Decision:** Six rows, armed at mount, closed 1.2 s after the first rows appear; never on pagination, refresh or return.
- **Why:** A list that animates while you scroll feels slow.
- **Rejected:** Animate every new row.
- **Decided by and when:** **PM requirement** (CR-001 §8) and **Owner**, 2027-01-01.
- **Evidence:** `NoticesListScreen.tsx` (`ENTRANCE_ROWS`, `ENTRANCE_WINDOW_MS`); `FirstLoadEntrance.tsx`.
- **Status:** ✅

#### M-03 · Reduce Motion is honoured everywhere

- **Decision:** Every animated element checks `useReducedMotion()`; the sheet, toast and shimmer are instant or still.
- **Why:** An accessibility guardrail (CR-001 §6); also a test hook (`globalThis.__reduceMotion`).
- **Rejected:** Animate regardless.
- **Decided by and when:** **PM requirement** (CR-001 §6), 2027-01-01.
- **Evidence:** LLD §9.4; `PressableScale`, `Skeleton`, `useEasedProgress`, `_layout.tsx`.
- **Status:** ✅

#### M-04 · The read transition plays when you come back to the list

- **Decision:** While the list is covered, rows hold their old look; on focus the dot fades and the title eases from bold to regular (200 ms).
- **Why:** You see which notice you just read.
- **Rejected:** Update instantly while hidden.
- **Decided by and when:** **PM requirement** (CR-001 §5.5), 2027-01-01.
- **Evidence:** `NoticeRow.tsx` (`holdReadStyle`, `shownRead`); `NoticeRow.test.tsx`.
- **Status:** ✅

### J. Tooling, quality gates and hooks

#### T-01 · npm as the package manager

- **Decision:** `package-lock.json`, npm scripts.
- **Why:** Zero friction for the reviewer.
- **Rejected:** pnpm; Yarn berry.
- **Decided by and when:** **Lead rec. → owner**, Planning, 2026-12-31.
- **Evidence:** HLD §2 (Package manager).
- **Status:** ✅

#### T-02 · ESLint (Expo flat config) and Prettier; no Biome

- **Decision:** `eslint-config-expo/flat`, `eslint-config-prettier`, `prettier-plugin-tailwindcss`.
- **Why:** Mainstream, with a React Native hooks ruleset.
- **Rejected:** Biome.
- **Decided by and when:** **Lead rec. → owner**, Planning, 2026-12-31.
- **Evidence:** HLD §2; `eslint.config.js`, `.prettierrc.js`.
- **Status:** ✅

#### T-03 · TypeScript strict with `noUncheckedIndexedAccess`

- **Decision:** Both flags on.
- **Why:** Catches missing-element mistakes in list and map code.
- **Rejected:** Loose mode.
- **Decided by and when:** **Lead rec. → owner**, Planning, 2026-12-31.
- **Evidence:** HLD §2; `tsconfig.json`.
- **Status:** ✅

#### T-04 · jest-expo and RNTL, on data and state first, plus key component tests

- **Decision:** 192 tests in 28 suites cover the mock API, stores, stale rule, unread logic, login, formatters and the main list/detail/sheet states.
- **Why:** The highest-value correctness checks for the lowest setup cost. `npm run check` (typecheck, lint, tests) is the single gate.
- **Rejected:** End-to-end (Maestro); no tests.
- **Decided by and when:** **Lead rec. → owner**, Planning, 2026-12-31.
- **Evidence:** HLD §2, §13; README §3.
- **Status:** ✅

#### T-05 · Husky hooks are the quality gate (there is no CI)

- **Decision:** pre-commit and pre-push hooks installed by `npm install`.
- **Why:** So no task can commit or push red code. It reverses the earlier "no hooks, local scripts only" (♻️ see chain E).
- **Rejected:** GitHub Actions (still out of scope); scripts only.
- **Decided by and when:** **Owner**, 2026-12-31.
- **Evidence:** commit `64abc6b`; tracker decisions 2026-12-31; `.husky/`.
- **Status:** ✅

#### T-06 · What the hooks run, and never `--no-verify`

- **Decision:** pre-commit: lint-staged (ESLint `--max-warnings=0`, Prettier, related Jest tests) then a whole-project typecheck. pre-push: the full `npm run check`.
- **Why:** Fast feedback at commit, the full net before anything leaves the machine.
- **Rejected:** Lint only.
- **Decided by and when:** **Owner**, 2026-12-31.
- **Evidence:** `.husky/pre-commit`, `.husky/pre-push`; `package.json` (`lint-staged`); HLD §2.
- **Status:** ✅

#### T-07 · Jest uses small stand-ins for Reanimated and the bottom sheet

- **Decision:** `jest.reanimated-mock.tsx` and `jest.bottom-sheet-mock.tsx` are loaded from `jest.setup.ts`.
- **Why:** Their worklet and gesture internals do not run in Jest. The cost is that animation and gestures are untested.
- **Rejected:** The libraries' own mocks; skip those tests.
- **Decided by and when:** **Found / necessity**, T5 and T6, 2027-01-01.
- **Evidence:** PR #5, PR #9; `jest.setup.ts`; README §3.
- **Status:** ✅

#### T-08 · Architecture rules are lint rules, not conventions

- **Decision:** `no-restricted-imports` (JSON, api), `no-restricted-syntax` (store names, colour literals).
- **Why:** Each rule is a regression guard for a real incident or decision (B-1, CR-001).
- **Rejected:** Code review only.
- **Decided by and when:** **Lead rec. → owner**, 2026-12-31 to 2027-01-01.
- **Evidence:** `eslint.config.js`; commits `0bd2002`, `81a5e42`; PR #5.
- **Status:** ✅

#### T-09 · Design-review skills committed, no hooks, in their own PR

- **Decision:** Impeccable 4.13.22 skills and agents under `.claude/`, ignored by ESLint and Prettier; no hooks, no local settings, telemetry off.
- **Why:** A checklist for native UI work; split out so the CR-001 PR stays reviewable.
- **Rejected:** Installing hooks; bundling it into PR #5.
- **Decided by and when:** **Owner**, T5 planning, 2027-01-01 (vetted by the lead).
- **Evidence:** PR #6 `1a5b262`; `eslint.config.js` ignores.
- **Status:** ✅

#### T-10 · Tests fix the clock at 2026-12-31T00:00:00Z

- **Decision:** A fixed `now`, a deterministic `random` and an instant `sleep`.
- **Why:** One active notice expires 2026-12-31T01:00Z, so real-clock counts drift during the day.
- **Rejected:** Use the real clock.
- **Decided by and when:** **Found / necessity**, Planning, 2026-12-31.
- **Evidence:** HLD §1.1, §13; `mockNoticesApi.test.ts`.
- **Status:** ✅

### K. Git, PR and multi-task workflow

#### G-01 · `main` is the integration branch

- **Decision:** T1 landed on `main`; later tasks branch from `origin/main`.
- **Why:** A throwaway integration branch added a merge for nothing.
- **Rejected:** A separate integration branch (`dweq0`).
- **Decided by and when:** **Owner** (approved change), 2026-12-31.
- **Evidence:** commit `81a5e42` (docs); tracker decisions 2026-12-31; shared context §2.
- **Status:** ✅ (♻️ replaces the throwaway branch)

#### G-02 · T3 was merged directly, once, and T2–T4 were paused for B-5

- **Decision:** When T4 found the Hermes `Intl` crash (B-5), T2–T4 were paused, T3 fixed the T1-owned `formatDate.ts` and merged straight to `main` at the owner's instruction.
- **Why:** T2 and T4 depended on the fix.
- **Rejected:** Fix on a separate branch first.
- **Decided by and when:** **Owner**, 2026-12-31.
- **Evidence:** commits `66a4cca`, `e676064`, `09b7dc2`; tracker CR-T4-1, CR-T3-2.
- **Status:** ✅ (one-off)

#### G-03 · Every task lands through a PR and a squash merge

- **Decision:** A task pushes its branch, opens a PR, the lead evaluates, the owner squash-merges; no one merges their own PR.
- **Why:** One commit per task on `main`, and a review gate with evidence.
- **Rejected:** Direct merges (used once for T3).
- **Decided by and when:** **Owner**, 2027-01-01 (♻️ replaces direct merges).
- **Evidence:** shared context §2; PRs #1–#17.
- **Status:** ✅

#### G-04 · T1 freezes every shared contract and installs every dependency

- **Decision:** Types, the API, stores, query keys, shared UI, routes and placeholders exist before parallel work starts.
- **Why:** Three tasks could then work at once without colliding.
- **Rejected:** Sequential tasks.
- **Decided by and when:** **Lead rec. → owner**, Planning, 2026-12-31.
- **Evidence:** ROADMAP §2; shared context §5.
- **Status:** ✅

#### G-05 · Path ownership, and change requests for anything else

- **Decision:** Each task edits only its owned folders; a change outside them goes through a numbered change request (CR-T3-1, CR-T3-2, CR-FIX-1).
- **Why:** Prevents merge conflicts and silent contract changes.
- **Rejected:** Everyone edits anywhere.
- **Decided by and when:** **Lead rec. → owner**, Planning, 2026-12-31.
- **Evidence:** ROADMAP §4; shared context §6, §8; tracker change requests.
- **Status:** ✅

#### G-06 · Tasks report through their own inbox; the lead writes the shared notes

- **Decision:** Each session writes only `inbox/T<n>.md`; the lead alone edits the shared context and tracker.
- **Why:** A single writer keeps the notes consistent.
- **Rejected:** Everyone edits the tracker.
- **Decided by and when:** **Lead rec. → owner**, 2026-12-31.
- **Evidence:** tracker decisions 2026-12-31; shared context §8.
- **Status:** ✅

#### G-07 · T2 before T4, and T4 in two phases

- **Decision:** T2 first, then T4. T4 Phase A merged alone; Phase B used a fresh branch because the Phase A branch had been squashed.
- **Why:** README and screenshots depend on the list; a squashed branch must not be reused.
- **Rejected:** Merge all at once.
- **Decided by and when:** **Owner**, 2027-01-01.
- **Evidence:** shared context §2; PRs #1, #3.
- **Status:** ✅

#### G-08 · Device locking was added, then rolled back and parked

- **Decision:** A lock script for the shared simulator/emulator existed briefly and was removed; dedicated Metro ports per workspace were documented instead.
- **Why:** Parallel workspaces fought over port 8081 and the emulator.
- **Rejected:** Locks (options A–D were discussed).
- **Decided by and when:** **Owner**, 2027-01-01.
- **Evidence:** tracker change log 2027-01-01; README ("Running several Expo projects?").
- **Status:** 🟡 parked

#### G-09 · Review follow-ups became one FIX task and one PR

- **Decision:** F-1 to F-7 went to a single task that owns exactly those files.
- **Why:** The original task owners were closed.
- **Rejected:** Reopen each task.
- **Decided by and when:** **Owner**, 2027-01-01.
- **Evidence:** PR #4 `3799631`; shared context §2.
- **Status:** ✅

#### G-10 · CR-003 went into the T6 PR, not a separate task

- **Decision:** CR-002 and CR-003 ship together as PR #9 with seven owner review rounds.
- **Why:** CR-003 re-coloured what CR-002 built; two PRs would have been churn.
- **Rejected:** A separate task (the planned T7).
- **Decided by and when:** **Owner**, 2027-01-01.
- **Evidence:** PR #9; tracker decisions 2027-01-01.
- **Status:** ✅

#### G-11 · Small PRs and conventional commit messages

- **Decision:** `feat(...)`, `fix(...)`, `docs: ...`, squash-merged.
- **Why:** `main` reads as one change per commit.
- **Rejected:** Merge commits.
- **Decided by and when:** **Lead rec. → owner**, PR #13, 2027-01-01.
- **Evidence:** README "Conventions"; `git log`.
- **Status:** ✅

#### G-12 · The engineering lead asks before deciding anything the PRD did not settle

- **Decision:** Every open question is posed with a recommendation; nothing is decided silently.
- **Why:** The owner wanted every engineering decision to be theirs.
- **Rejected:** The lead decides.
- **Decided by and when:** **Owner**, Planning, 2026-12-31.
- **Evidence:** planning conversation; HLD §2 ("confirmed with the owner").
- **Status:** ✅

### L. Documentation and publishing

#### L-01 · HLD and ROADMAP written first; the shared context wins when they lag

- **Decision:** `docs/HLD.md` and `docs/ROADMAP.md` came before any code, and later approved changes were recorded in the shared context.
- **Why:** A design and a plan to split into four tasks, and a rule for conflicts.
- **Rejected:** Code first.
- **Decided by and when:** **Owner**, Planning, 2026-12-31.
- **Evidence:** commit `2a07797`; shared context header.
- **Status:** ✅

#### L-02 · The README follows the brief's four sections

- **Decision:** How to run; decisions and trade-offs; before shipping; what to do with more time. The HLD is linked as a high-level design only.
- **Why:** It is what the reviewer asked for, and a half-page is enough.
- **Rejected:** Link the HLD as the full design.
- **Decided by and when:** **PM requirement** (PRD §8, the brief), PR #11 `d65c363`, 2027-01-01.
- **Evidence:** PRD §8; PR #11; README.
- **Status:** ✅

#### L-03 · Screenshots on Android and iOS, retaken after the redesign

- **Decision:** Android Pixel_10 (Expo Go 58) and one iPhone 17 simulator image; retaken in PR #10 and the iOS login in PR #16.
- **Why:** The README must match the app as built. Expo Go's dev button is visible in some images and is noted.
- **Rejected:** Old screenshots.
- **Decided by and when:** **Lead rec. → owner**, 2027-01-01 to 2027-01-02.
- **Evidence:** PR #3, #10, #16; `docs/screenshots/`.
- **Status:** ✅

#### L-04 · PRODUCT.md and DESIGN.md at the repo root

- **Decision:** DESIGN.md is the visual source of truth implemented through `tokens.ts`.
- **Why:** A design system other people can read.
- **Rejected:** Only code comments.
- **Decided by and when:** **Owner**, T5 planning, 2027-01-01.
- **Evidence:** PR #5; DESIGN.md; PRODUCT.md.
- **Status:** ✅

#### L-05 · The repository was made public after a secret scan

- **Decision:** Tracked files and history were scanned; the repo, its description and topics were set.
- **Why:** The take-home is delivered as a link.
- **Rejected:** Keep private.
- **Decided by and when:** **Owner**, 2027-01-01.
- **Evidence:** tracker change log 2027-01-01.
- **Status:** ✅

#### L-06 · Change requests live in `docs/change-requests/`

- **Decision:** CR-001 to CR-003 moved out of the repo root with links fixed.
- **Why:** A tidy root.
- **Rejected:** Leave at the root.
- **Decided by and when:** **Lead rec. → owner**, PR #14 `76bee5f`, 2027-01-01.
- **Evidence:** PR #14; `docs/change-requests/`.
- **Status:** ✅

#### L-07 · A Conventions section in the README

- **Decision:** The rules a contributor must follow, each checked against code.
- **Why:** Most are enforced by lint or hooks; the rest needed writing down.
- **Rejected:** Tribal knowledge.
- **Decided by and when:** **Lead rec. → owner**, PR #13 `ad098cd`, 2027-01-01.
- **Evidence:** PR #13; README "Conventions".
- **Status:** ✅

#### L-08 · README section 4 is proposals only

- **Decision:** Unread-first ordering, read state synced across devices, notification preferences, auto-archive, community-language localisation, search and "Clear" are **not built and not decided**.
- **Why:** The README separates what is built from what is only proposed.
- **Rejected:** Present them as planned features.
- **Decided by and when:** **Lead rec. → owner**, PR #11, 2027-01-01.
- **Evidence:** README §4; PR #11.
- **Status:** 🟡 (proposals)

#### L-09 · An LLD and this decision log, written from the code

- **Decision:** `docs/LLD.md` and `docs/DECISIONS.md`, with a claims ledger and a sample check against the code.
- **Why:** The owner must walk the code on a call and make a live change.
- **Rejected:** Relying on memory or the HLD.
- **Decided by and when:** **Owner**, 2027-01-02.
- **Evidence:** this PR.
- **Status:** ✅

---

## 4. Supersession chains

How things changed, so you can say "that was X, then Y, because Z". Each arrow is a decision entry or a PR.

```mermaid
flowchart LR
  A1["Atkinson Hyperlegible (CR-001)"] --> A2["System font SF Pro or Roboto (PR #8)"]
  B1["Category tints (CR-002, CR-003)"] --> B2["State tints: expired, emergency, unread, read (PR #9)"]
  C1["Amber priority tag (T5)"] --> C2["All red (T6 early rounds)"] --> C3["Neutral, red on emergency, Expired look on expired (PR #9)"]
  D1["Badge = always total (CR-002)"] --> D2["Badge follows the filter (PR #9)"]
  E1["No hooks, local scripts only"] --> E2["Husky hooks, no CI"]
  H1["Sentry (PRD F7)"] --> H2["Logger plus error boundary"]
```

| Chain                       | Steps (oldest first)                                                                                                                                                                                                                                                         | Who / when                                   | Evidence               |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- | ---------------------- |
| **A** Typeface              | Atkinson Hyperlegible via `@expo-google-fonts` (CR-001 §9, "semibold" rendered as Bold) ♻️ → the platform system font, weights only                                                                                                                                          | PM (CR-001), then **Owner**, 2027-01-01      | PR #5; PR #8 `dbf6c8a` |
| **B** Card tint             | Emergency red + accent tint for high priority (T5) ♻️ → CR-002 tile colours (grey, black text, several review rounds) ♻️ → CR-003 per-category tints (PM) ♻️ → **tint by state: expired > emergency > unread > read**                                                        | PM, then **Owner** rounds 1–5, 2027-01-01    | PR #5; PR #9; P-20     |
| **C** Priority badge        | Amber accent tag + tint for non-emergency, danger tag for emergency (T5) ♻️ → red on every high-priority notice ♻️ → badge in the category's colours, red only on expired ♻️ → **neutral on every non-emergency notice, red on emergency, Expired-label colours on expired** | **Owner**, rounds 2–6, 2027-01-01            | PR #9; V-03            |
| **D** Unread badge / header | A text line "N unread" + a quiet "Mark all as read" text action (CR-001) ♻️ → a number badge beside the title, "always the total" (CR-002) ♻️ → **badge follows the selected filter**; Mark all moved into the sheet                                                         | PM (CR-002), then **Owner**, 2027-01-01      | PR #9; P-19; V-04      |
| **E** Quality gates         | "npm run check, no CI, no git hooks" (planning) ♻️ → **Husky pre-commit and pre-push hooks**                                                                                                                                                                                 | **Owner**, 2026-12-31                        | `64abc6b`; T-05        |
| **F** Login                 | T1 placeholder "Continue (dev)" ♻️ → **mock phone + OTP** (`useLoginFlow`)                                                                                                                                                                                                   | Planned at planning; built by T3, 2026-12-31 | `0bd2002`; `66a4cca`   |
| **G** Integration branch    | A throwaway branch `dweq0` ♻️ → **`main`**                                                                                                                                                                                                                                   | **Owner**, 2026-12-31                        | G-01                   |
| **H** Error reporting       | Sentry with a no-op DSN (PRD F7) ♻️ → **logger + error boundary + hidden test-error trigger**                                                                                                                                                                                | **Owner**, planning                          | P-14                   |
| **I** Detail image          | Full-width, rounded bottom corners (CR-001 §5.2) ♻️ → **inset card, four rounded corners** → plus a **shimmer** while loading                                                                                                                                                | **Owner**, T5 follow-ups, 2027-01-01         | V-06; V-07             |
| **J** Palette               | CR-001 warm proposal (`#FAF7F2`, river teal, amber) ♻️ → **CR-003 teal set** (`#087C75`)                                                                                                                                                                                     | PM, 2027-01-01                               | PR #9; V-01            |
| **K** Header actions        | "Stats" and "Log out" text links (T1) ♻️ → compact Stats and Log out beside a big title (CR-001) ♻️ → **three-dot sheet + gear; Log out last on Settings** (CR-002)                                                                                                          | PM, 2027-01-01                               | PR #9; P-15            |
| **L** Merge process         | T3 merged directly (one-off) ♻️ → **PR, lead review, squash merge**                                                                                                                                                                                                          | **Owner**, 2026-12-31 → 2027-01-01           | G-02; G-03             |
| **M** Stale copy            | PRD "Last updated {time}" ♻️ → "Updated {relative}. May be out of date."                                                                                                                                                                                                     | PM (CR-001), **Owner** approved              | P-07                   |
| **N** Device locking        | Added to coordinate parallel workspaces ♻️ → **removed and parked**; per-workspace Metro ports documented                                                                                                                                                                    | **Owner**, 2027-01-01                        | G-08                   |
| **O** Toast                 | The default sonner slide toast with a button ♻️ → **compact one-row toast with a text action, fading in place, announced**                                                                                                                                                   | PM (CR-002 §3.6), lead (F-8), 2027-01-01     | V-08; X-07             |

---

## 5. Deviations from the PRD and from the PM's change requests

### 5.1 From the PRD

| Topic                         | PRD said                                                 | Built                                                                                                     | Approved by                   | Evidence     |
| ----------------------------- | -------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- | ----------------------------- | ------------ |
| Sentry (F7, AC 10)            | Integrate Sentry; a test error appears in Sentry         | Logger + error boundary; the test error proves the boundary (README lists Sentry under "before shipping") | **Owner**, planning           | P-14; HLD §3 |
| Stats metric set (F7)         | Proposed set with p95, cache hits, time to first content | Four metrics, in memory                                                                                   | **Owner**, planning           | P-13         |
| `FlatList` (§6)               | "`FlatList` virtualization"                              | FlashList v2 (same intent)                                                                                | **Owner**, planning           | A-08         |
| Failures on all requests (F3) | "Fails roughly 1 in 5 requests"                          | `listNotices` and `getNotice` only; `listNoticeRefs` never fails                                          | **Owner**, planning           | E-09         |
| `nextPage \| cursor` (F3)     | Either                                                   | An opaque keyset cursor                                                                                   | **Owner**, planning           | E-08         |
| Logout location (F6)          | "Logout available from the list screen"                  | Last element of the Settings page                                                                         | **PM** (CR-002)               | P-15         |
| Stale banner copy (F4)        | "… Last updated {time} …"                                | "… Updated {relative} …"                                                                                  | **PM** (CR-001), **Owner** OK | P-07         |
| Code hint (F6)                | A labelled mock OTP                                      | Hint "MOCK: use code 123456" **always visible**                                                           | **Owner**                     | P-18         |
| Dark mode                     | Non-goal                                                 | Explicitly pinned to light                                                                                | **Owner**                     | P-24         |

### 5.2 From the PM's change requests

| CR and section | CR said                                            | Built                                                                 | Approved by                  | Evidence |
| -------------- | -------------------------------------------------- | --------------------------------------------------------------------- | ---------------------------- | -------- |
| CR-001 §9      | Atkinson Hyperlegible                              | System font                                                           | **Owner**                    | V-02     |
| CR-001 §5.2    | Full-width detail image, rounded bottom corners    | Inset card, four corners                                              | **Owner**                    | V-06     |
| CR-001 §5.1    | "N unread" line + quiet "Mark all as read"         | Removed: badge and sheet (CR-002 wins where they overlap)             | **PM** (CR-002)              | V-04     |
| CR-002 §3.4    | Badge = total across categories                    | Badge = selected category                                             | **Owner**                    | P-19     |
| CR-003         | Category tints for cards                           | State tints (expired, emergency, unread, read). The PM is to be told. | **Owner**                    | P-20     |
| CR-003         | A red High priority badge on every priority notice | Neutral, red only on emergency, Expired look on expired               | **Owner**                    | V-03     |
| CR-003         | Search in the header                               | Not built                                                             | **Owner**                    | P-17     |
| CR-003         | The PM's Lucide icon set                           | Closest Ionicons                                                      | **Owner**, T6 planning       | A-18     |
| CR-003 image   | Service card looks white in the redesign image     | Unread cards carry the teal-green tint (read ones are white)          | **Owner** (noted for the PM) | P-20     |

---

## 6. Problems found and lessons learned

Each: **cause → fix → guard** (the test or lint rule that stops it coming back).

| ID                      | Problem                                                          | Cause                                                                                                                                                    | Fix                                                                                                                                   | Guard added                                                                                                                             |
| ----------------------- | ---------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| **B-1**                 | The app crashed on launch ("Something went wrong")               | The React Compiler cached Zustand store calls whose binding names did not start with `use`, so hooks broke                                               | Renamed to `useSessionStore`, `useReadStore`, `useDevSettingsStore` (`81a5e42`)                                                       | ESLint `no-restricted-syntax` requiring `use…` for every `create(...)` (Jest does not run the compiler, so lint is the only guard)      |
| **B-2**                 | After a failed refetch and a restart, the offline cache was gone | The persister kept only `status === 'success'` queries, and a failed refetch flips status to `error` while the data stays                                | Persist any notices query that has data (`81a5e42`)                                                                                   | `persister.test.ts` (5 tests, incl. "keeps a notices query whose refetch FAILED but still has data")                                    |
| **B-3**                 | Android emulator rejected the project                            | The Pixel_10 image shipped Expo Go 57; SDK 58 needs 58                                                                                                   | Installed Expo Go 58; README documents the fallbacks (`872e438`)                                                                      | README run guide and risk R-1; no code guard                                                                                            |
| **B-4**                 | Opening a notice crashed                                         | `findCachedNotice` assumed every feed cache was `InfiniteData`; the placeholder list was a plain query                                                   | Skip non-infinite caches; the placeholder became `useInfiniteQuery` (`872e438`)                                                       | `findCachedNotice.test.ts` ("does not throw when a cache entry … is NOT infinite data")                                                 |
| **B-5**                 | Any import of `formatDate.ts` crashed the app                    | `new Intl.RelativeTimeFormat` ran at module load, and Hermes in Expo Go 58 has no such constructor                                                       | Lazy construction with an absolute-date fallback (`e676064`), later hand-rolled English (F-1) and lazy `DateTimeFormat` (F-4) (PR #4) | `formatDate.test.ts` stubs the constructor away; README Conventions: "No `Intl.*` at module top level"                                  |
| **Toast a11y**          | Undo and Retry were unreachable with TalkBack                    | The toast was silent; its 0 pt positioner kept it out of Android's accessibility tree; a slide moved the drawn button away from its accessibility bounds | Announcement (PR #4), positioner height + 10 s duration (PR #5), fade instead of slide (PR #7)                                        | `toast.test.ts` (announcement, duration). The accessibility tree itself was checked by hand with TalkBack; there is no automated guard. |
| **Phone digits**        | "Send code" rejected a number that looked valid                  | The field showed 10 digits (masked) but the hook stored the raw typed text, so an 11th keystroke was hidden yet counted                                  | Store `formatPhoneMask(input)` (PR #16 `89a1b50`)                                                                                     | Three `useLoginFlow` tests (the first fails on the old hook)                                                                            |
| **iOS input alignment** | Login inputs sat about 7 px low on iOS                           | `text-body` also set a 24 pt line height, and a single-line iOS `TextInput` draws its text toward the bottom of an oversized line box                    | Set only the font size; use `min-h-touch` (PR #15 `2576627`)                                                                          | None automated; verified by measuring the placeholder and box centres on the iPhone 17 simulator                                        |
| **F-2**                 | A pasted `+1 …` number showed a wrong mask                       | The mask took the first 10 digits without dropping the leading `1`                                                                                       | Shared `dropCountryCode` helper (PR #4)                                                                                               | `phone.test.ts`                                                                                                                         |
| **F-3**                 | An unexpected login error became an unhandled rejection          | `verifyCode` rethrew non-OTP errors from an `onPress` handler                                                                                            | Catch everything; inline message; log class name only (PR #4)                                                                         | `useLoginFlow.test.ts`                                                                                                                  |

**Lessons (memorise these three):**

1. **A tool guard beats a note.** B-1 and the no-hex rule are lint rules because Jest cannot see compiler behaviour and reviewers forget.
2. **Test on the real runtime early.** B-1 and B-5 passed `npm run check` and still crashed on a device, and B-3 only showed up on an Android emulator. Expo Go and Hermes differ from Jest.
3. **Persist what is there, not what succeeded.** The offline story depends on keeping data when a refetch fails.

---

## 7. Open, proposed and parked items

Nothing in this section is decided or built.

| Item                                                                                                                                                          | Status                            | Where it came from          |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- | --------------------------- |
| **Unread-first ordering** (unread on top, emergencies first, read notices move down; apply on refresh, not live; paging needs server knowledge of read state) | 🟡 proposal                       | README §4                   |
| **Read state synced across devices** (server-side)                                                                                                            | 🟡 proposal                       | README §4                   |
| **Notification preferences per category** (emergency always on, quiet hours)                                                                                  | 🟡 proposal                       | README §4                   |
| **Auto-archive expired notices**                                                                                                                              | 🟡 proposal                       | README §4                   |
| **Community-language localisation** (and layout checks for other scripts)                                                                                     | 🟡 proposal                       | README §4                   |
| **Search** and a **"Clear" action**                                                                                                                           | 🟡 future scope                   | CR-002 §7; README §4 (P-17) |
| **Derive expiry when displayed**, not when fetched                                                                                                            | 🟡 proposal                       | README §4; LLD §18          |
| **Device-locking** for parallel workspaces                                                                                                                    | 🟡 parked (rolled back)           | G-08                        |
| **Haptics** on chip selection and mark-all                                                                                                                    | 🟡 proposal                       | P-25                        |
| **Persist stats history, p95 latency, cache-hit ratio**                                                                                                       | 🟡 proposal                       | README §4                   |
| **NetInfo "You're offline" indicator**                                                                                                                        | 🟡 proposal                       | README §4                   |
| **Push notifications for emergency notices**, dark mode, image prefetch, localisation groundwork                                                              | 🟡 proposals                      | README §4                   |
| **EAS preview APK or store build for reviewers**, Sentry with source maps, CI, real auth, server-issued ids, gate the MOCK hint behind `__DEV__`              | 🟡 "before shipping"              | README §3; HLD §1 non-goals |
| **Tell the PM** the card tint follows state (not category) and the redesign image's Service card looks white                                                  | open action                       | PR #9 review                |
| **README edits after this PR** (link lines to these two documents, suggested in the PR)                                                                       | open action, needs owner approval | this PR                     |
| **iOS tap-through and VoiceOver** never driven or tested                                                                                                      | known gap                         | LLD §18                     |

---

## 8. Likely questions on the walkthrough call

Short answers. The ID after each points to the entry with the full reasoning.

### Architecture and libraries

1. **Why Expo?** The reviewer runs `npx expo start` with no native build, and with Sentry out nothing needed native code. (A-01)
2. **Why Expo Router and `Stack.Protected`?** File routes, typed routes and a declarative auth gate: flipping the session flips which screens exist. (A-02)
3. **Why TanStack Query?** Paging, refresh, error states and a persisted offline cache in one standard tool, instead of a hand-rolled reducer. (S-01)
4. **Why Zustand for the rest?** Tiny stores per concern with selector subscriptions, so one read-state change re-renders one row. (S-02, S-08)
5. **Why FlashList instead of FlatList?** A recycling list with no size estimates on the New Architecture; it keeps the PRD's virtualization intent. (A-08)
6. **Why NativeWind?** Utility classes generated from one token file, so colours and spacing have a single source. (A-09, V-15)
7. **Why a `NoticesApi` interface?** So the mock can be replaced by an HTTP client in one line, and the UI never knows. (A-04)
8. **Why is the React Compiler on, and why the `use…` rule?** It memoises automatically; the price is that a store not named `use…` gets cached and breaks, so lint enforces the name. (A-12, S-06)

### Data and API

9. **Why a keyset cursor, not page numbers?** It is stable under ties and changing data, and the pinned `asOf` stops a notice flipping from active to expired mid-scroll. (E-08)
10. **Why are expired notices at the bottom?** The PM wanted them visible but not crowding live ones; hiding them would drop a third of the data. It is a one-line change in `sortedVisible`. (P-01)
11. **Why does `listNoticeRefs` never fail?** Badges and mark-all must stay deterministic while the list and detail exercise every error state. (E-09, E-10)
12. **Why is `now()` injected?** Tests use a fixed clock, and a notice expires during the day, so real-clock counts drift. (P-03, T-10)
13. **How do you handle the future-dated notice?** It is filtered out everywhere, and `getNotice` returns NotFound. (P-02)

### State, offline and read

14. **How does stale work?** A failure after the last success (or the cache's own update time) marks a feed stale; the next success clears it. (O-01, O-02)
15. **Why doesn't a load-more failure show the banner?** The loaded pages are fresh, so the footer shows the error and Retry instead. (O-03)
16. **Why is refresh out of band?** `refetch()` re-requests every loaded page and would replace the list on failure. (A-14)
17. **Why per-user read state?** Two logins on one device must not share it, and logging out must not erase it. (P-10, S-12)
18. **What does Undo restore?** Only the ids that action newly marked. (S-11)
19. **Why does opening a notice make no request?** The detail query is seeded from the list cache; a stale list triggers a background refetch, and a failure keeps the cached copy. (A-15, O-09)
20. **Why are feeds persisted for 7 days?** It is a generous offline window, and `gcTime` matches the persister so nothing is collected early. (S-04)

### Auth and privacy

21. **Why a hashed user id?** It is stable per phone so read state survives logout, and the phone is never stored. (U-01, U-03)
22. **What is the weakness?** A salted SHA-256 of a 10-digit number is brute-forceable, so it is an on-device key only; a real backend would issue opaque ids. (U-08)
23. **Why is the OTP hint always visible?** Reviewers have no SMS. (P-18)

### Observability and quality

24. **Why no Sentry?** It needs a dev build, which conflicts with the Expo Go run path; a logger plus an error boundary cover the brief. (P-14)
25. **How do you test time, randomness and delay?** All three are injected into the mock. (E-12)
26. **Why Husky hooks and no CI?** The owner wanted red code blocked locally; CI is listed under "before shipping". (T-05, T-06)
27. **What is not tested?** End-to-end flows, gestures and animation (mocked), FlashList virtualization, VoiceOver and iOS taps. (LLD §14, §18)

### UI and accessibility

28. **Why does card tint follow state?** Users act on state; only emergency stays saturated. It deviates from the PM's category tints. (P-20)
29. **Why does the badge follow the filter?** It shows what "Mark all as read" will affect right now. (P-19)
30. **Why the system font?** Native feel, nothing to load, a real semibold; it replaced Atkinson. (V-02)
31. **What did you do for screen-reader users?** Labels and roles on every element, never colour alone, 44 pt targets, announced toasts with real positioner height, fade instead of slide, 10 s with a screen reader, and focus return from the sheet. (X-05, X-06, X-07, X-08, X-09)
32. **How is Reduce Motion handled?** Every animation checks `useReducedMotion()`; the sheet, toast and shimmer are instant or still. (M-03)

### Process

33. **How did you run parallel work?** A frozen foundation (T1), three tasks on separate branches with owned paths, a change-request rule, and PRs reviewed by the lead and squash-merged. (G-04, G-05, G-03)
34. **What would you change first?** Real auth with server-issued ids and server-side read state, then unread-first ordering, CI, and an end-to-end test for login → read → relaunch. (L-08, U-08)
35. **How do you swap in a real API?** Write `createHttpNoticesApi()`, change `api/index.ts`, keep the instrumentation, bump the cache buster if shapes change. (LLD §19.1)

---

## 9. Numbers and names cheat sheet

| Thing                            | Value                                                                                                                                                                          | Where                                                   |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------- |
| Notices in the file / visible    | **45 / 44**                                                                                                                                                                    | `notices.json`; `ntc_0020` is future-dated (2027-03-03) |
| Per category (visible)           | general **14**, service **12**, event **11**, emergency **7**                                                                                                                  | test clock `2026-12-31T00:00:00Z`                       |
| Expired / no image               | **15** / **18**                                                                                                                                                                | same                                                    |
| Edge-case records                | long title `ntc_0004` (119 chars), empty body `ntc_0008`, broken image `ntc_0016` (`example.invalid`), future `ntc_0020`                                                       | README §2                                               |
| Tie-break                        | `ntc_0004` before `ntc_0019` (same timestamp)                                                                                                                                  | `compareNotices`                                        |
| Page size / delay / failure rate | **10** / **400–900 ms** / **0.2**                                                                                                                                              | `api/index.ts`                                          |
| Cursor                           | base64 `{v:1, asOf, g, p, id}`                                                                                                                                                 | `api/cursor.ts`                                         |
| Query defaults                   | `networkMode: 'always'`, `retry: false`, `staleTime` 30 s, `gcTime` 7 d                                                                                                        | `queryClient.ts`                                        |
| Persister                        | AsyncStorage `melyn.query.v1`, `maxAge` 7 d, buster `v1-schema1`                                                                                                               | `persister.ts`, `keys.ts`                               |
| Storage keys                     | `melyn.session.v1` (SecureStore), `melyn.read.v1`, `melyn.dev.v1`, `melyn.query.v1`                                                                                            | `keys.ts`                                               |
| Query keys                       | `['notices', userId, category]`, `['notice', userId, id]`, `['notice-refs', userId]`                                                                                           | `queryKeys.ts`                                          |
| User id                          | `sha256('melyn-mock-v1:' + E.164)`                                                                                                                                             | `userId.ts`                                             |
| Mock login                       | code `123456`, resend 30 s, send delay 600 ms, NANP 10 digits, fixed `+1`                                                                                                      | `mockAuth.ts`, `phone.ts`                               |
| Badge cap                        | `99+`                                                                                                                                                                          | `unread.ts`                                             |
| Toast with a screen reader       | 10 s; positioner height 240                                                                                                                                                    | `toast.ts`, `_layout.tsx`                               |
| Targets and caps                 | 44 pt touch; chips 36 pt + `hitSlop`; font-scale cap 1.6×                                                                                                                      | `tokens.ts`, `CategoryChips.tsx`                        |
| Palette                          | page `#F7F8F6`, teal `#087C75`, dark teal `#075E59`, text `#202522`, danger `#A93E35`                                                                                          | `tokens.ts`                                             |
| Radii                            | card 14, input 12, sheet 24                                                                                                                                                    | `tokens.ts`                                             |
| Motion                           | press 120 ms (0.98), chip 180, read 200, entrance 240, stagger 40, shimmer 1400                                                                                                | `tokens.ts`                                             |
| Versions                         | Expo SDK 58.1, React 19.3, React Native 0.88, TypeScript 6.0, TanStack Query 5.109, Zustand 5.1, NativeWind 4.2, FlashList 2.3, sonner-native 0.28, `@gorhom/bottom-sheet` 5.2 | `package.json`                                          |
| Tests                            | **192 in 28 suites**                                                                                                                                                           | `npm test`                                              |
| App id                           | `ca.melyn.notices`                                                                                                                                                             | `app.json`                                              |
| Blockers                         | B-1 React Compiler + store names, B-2 persister dropped error-state data, B-3 old Expo Go, B-4 cache shape, B-5 Hermes `Intl`                                                  | section 6                                               |
| Change requests                  | CR-001 visual polish, CR-002 header actions and list clarity, CR-003 Notices redesign                                                                                          | `docs/change-requests/`                                 |
| Tasks                            | T1 foundation, T2 list, T3 detail + login, T4 stats + delivery, FIX, T5 CR-001, T6 CR-002 + CR-003, T7 these docs                                                              | section 2                                               |
| Pull requests                    | #1–#17 (`main` at `2268b48`)                                                                                                                                                   | `git log`                                               |
