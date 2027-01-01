# CR-001: Visual and UX polish

Status: Draft v1 for engineering lead review
Type: Change request against [`PRD.md`](../../PRD.md) (non-functional / presentation only)
Scope intent: small; planning, sequencing and task breakdown are the engineering lead's call.

---

## 1. Why

The app meets the PRD functionally, but it looks like a default template: white background, slate-grey cards, system font, stock blue, red badges, and a heavy amber left border for priority. Every row carries the same visual weight, and a single notice can show three markers at once (unread dot, tag, border). There is no motion. For a platform serving First Nations communities, we want the app to feel **calm, warm and trustworthy**, with emergencies clearly the one exception.

## 2. Goals and non-goals

**Goals**
- A cohesive, modern, warm visual identity driven entirely by design tokens.
- Clearer hierarchy: members find what's urgent and what's new in about a second.
- Subtle motion that confirms actions, never decorates.
- Better-feeling empty, error, stale and loading states.

**Non-goals**
- No behaviour, data, API, navigation or state changes. All PRD acceptance criteria still pass unchanged.
- No new screens, no dark mode, no localization, no custom illustration set.
- No Indigenous patterns, motifs, art or symbols unless supplied and approved by the community. Warmth comes from colour, type and spacing only.
- No heavy new dependencies; prefer what the app already uses.

## 3. Using Impeccable

[Impeccable](https://impeccable.style/) is a design skill for coding agents: a shared vocabulary of commands plus a list of common "AI-generated design" tells to avoid.

**Caveat:** it is web-first. Its docs say nothing about React Native, and its CSS-based detector and `live` / `generate` modes will not work on this app. Use it as a **design-review checklist and context file**, and apply the results by hand in the app's own styling system.

Suggested workflow for the engineer:
1. `/impeccable init` writes `PRODUCT.md` (audience, tone: calm, respectful, community-first, one-handed use, often poor signal). Prefill it from section 1.
2. `/impeccable document` records the visual system in `DESIGN.md` from section 4. `DESIGN.md` becomes the visual source of truth, implemented through the app's design tokens.
3. Run `critique` on list and detail first, then work in small passes: `typeset`, `colorize`, `layout`, `animate`, `harden`, finishing with `polish`.
4. Run the anti-pattern list (`impeccable.style/slop`) as a manual review. The ones that apply here: nested cards, side-tab accent borders, identical card grids, gradient text, glow effects, bounce easing, low contrast, cramped padding.
5. Install Impeccable at **project level** so everyone working on the app shares the same design context. Commit `PRODUCT.md` and `DESIGN.md`, because they are the design record.

## 4. Visual direction (proposed, to be refined with `DESIGN.md`)

No brand assets were supplied, so these are proposals. All text pairs below meet WCAG AA (4.5:1 or better, checked).

**Colour**

| Token | Proposed | Role |
|---|---|---|
| `bg` | `#FAF7F2` | App background (warm off-white) |
| `surface` | `#FFFFFF` | Cards, inputs |
| `surfaceMuted` | `#F1ECE4` | Skeletons, read rows, chips at rest |
| `border` | `#E7DFD3` | Hairlines (used sparingly) |
| `text` | `#2B2622` | Primary text (14:1 on bg) |
| `muted` | `#6B6258` | Secondary text (5.6:1 on bg) |
| `primary` | `#1E6B66` | Deep river teal: actions, selected chip, unread dot (white on it 6.3:1) |
| `accent` | `#9A4A07` | High priority (6.3:1 on white; on its 12% tint 5.2:1) |
| `danger` | `#B42318` | Emergency and errors (6.6:1 on white) |
| `success` | `#2F7D4F` | Positive confirmation |

- Priority, read state and emergency stay conveyed by **text, shape or weight as well as colour**, as today.
- Emergency category is the only place a strong, saturated treatment is allowed, so it stays the loudest thing on screen.
- Drop the red unread badge on chips. Use a quiet count in the chip instead (see 5.1), so red keeps meaning "urgent".

**Type**
- **Atkinson Hyperlegible** (free, open licence) as the single typeface family, with the system font as fallback. It was designed for legibility by readers with low vision and suits a community audience with a wide range of ages, eyesight and reading comfort. Avoid Inter by reflex.
- Scale: title 28/34, heading 20/26, body 16/24, meta 14/20, caption 12/16. Keep body at 16 or larger. Everything respects dynamic type.
- Titles use semibold; tight tracking only on large sizes. Maximum line length about 65 characters on detail.

**Space, shape, depth**
- 4-pt spacing grid; screen gutters 20; 12 between cards; 16 inside.
- Radii: cards 16, chips and tags full, inputs 12.
- Depth through tone, not borders: white card on warm background with a very soft shadow (low opacity, large blur). No hairline plus wide-shadow combos, no nested cards, no side-tab borders.

## 5. Requirements

### 5.1 Notices list
- **Row**: card on `bg`, no heavy left border. Layout: category label (small caps-free, `muted`) above a 2-line title, then preview, then department and relative date on one meta line.
- **Unread**: semibold title plus a small `primary` dot. **Read**: regular weight, `muted` title, no dot. Both still announced by screen readers (labels unchanged).
- **High priority**: a compact "High priority" tag with an icon and an `accent` tint on the tag, plus a subtle `accent` tint on the card. **Emergency** rows additionally use `danger` for the tag and icon.
- **Expired**: muted, tagged, at the bottom (unchanged); no extra decoration.
- **Header block**: a large "Notices" title (replaces the stock header title), then a one-line summary such as "3 unread" or "You're all caught up". Search and filters are not in scope.
- **Chips**: pill chips on `surfaceMuted`; selected chip filled `primary`; unread count shown as a quiet number inside the chip (hidden at 0). Chip row sticks below the header while scrolling.
- **Mark all as read**: a quiet text action beside the summary line, not a full-width ghost button.
- **Stale banner**: restyled as a soft, rounded `accent`-tinted strip with an icon, one short line ("Showing saved notices · Updated 2 min ago") and a small "Retry". Same copy requirements as PRD F4: it must still say the data may be out of date.
- **States**: skeletons match the new card shape; empty and error states get a calm icon, one-line message and one action. No cartoon illustrations.

### 5.2 Notice detail
- Image (if present) full-width at the top with rounded bottom corners and a soft placeholder while loading; failed-image placeholder uses `surfaceMuted` with an icon and "Image unavailable".
- Title in heading type, then a meta row: department, published date, category/priority/expired tags.
- Body at 16/24 with comfortable line length and spacing; the empty-body message styled as quiet secondary text.
- Large, native-feeling back affordance; the stock empty header title is replaced by a clean, solid header in the warm background colour. No frosted-glass or blur effects, so iOS and Android look the same.

### 5.3 Login and Stats
- Login: warm background, app name as a simple wordmark (text only), generous spacing, clear inline errors, primary button full-width. No illustration.
- Stats: metrics as simple stat rows or small cards on `surface`, consistent type scale. The failure switch and test-error action keep working and stay visually separate under a "Developer" heading.

### 5.4 Shared components
- `Button`: variants restyled (primary filled teal, secondary on `surfaceMuted`, ghost text); pressed state is a slight scale and tone change, not only reduced opacity.
- `Tag`, `AppText`, `Screen`, `EmptyState`, `ErrorState`, `Skeleton`, `Spinner`, toasts: updated to the tokens above. No component API changes.

### 5.5 Motion (subtle)
- Press feedback on rows, chips and buttons: scale to about 0.98 over about 120 ms.
- First-load list entrance: short fade and 8-pt rise, staggered for the first screenful only; never on pagination or refresh.
- Read transition: when returning from detail, the row's dot fades out and the title eases to regular weight (about 200 ms).
- Chip selection and count changes animate (fade or slide of the highlight), 150–200 ms.
- Skeleton shimmer is gentle, slow, and stops once content is shown.
- Easing: ease-out only, no bounce or elastic. Light haptics on chip select and Mark all as read (iOS; skipped where unsupported).
- Every animation is disabled or reduced when the OS "Reduce Motion" setting is on.

## 6. Accessibility guardrails (must not regress)
- All text pairs at least 4.5:1; large text at least 3:1; touch targets at least 44 pt.
- Existing accessibility labels, roles and live regions are kept; none removed by restyling.
- Priority, read, expired and emergency are never colour-only.
- Layout holds at the largest dynamic type size; no fixed heights on text containers.
- Reduce Motion respected.

## 7. Acceptance criteria
1. All existing tests pass; no changes to data, state, API or navigation behaviour.
2. A single token file plus `DESIGN.md` define colour, type, spacing, radius and shadow. No hard-coded colours in screens or components.
3. List, detail, login and stats match section 5 on iOS and Android.
4. Each state is restyled and checked: loading, empty, initial error, load-more error, refresh error, stale, read/unread, high priority, emergency, expired, long title, empty body, missing image, failed image.
5. Contrast and Reduce Motion verified manually; Impeccable `critique` and `polish` passes done and the findings logged in the PR description.
6. List scrolling stays smooth (no dropped frames noticed on a mid-range Android emulator or device); animations do not run during pagination.
7. README screenshots retaken after the restyle.

## 8. Risks and mitigations

| Risk | Mitigation |
|---|---|
| Impeccable is web-oriented and may suggest CSS-only ideas | Treat as a checklist; all output is applied through the app's own styling and tokens. |
| Restyle touches many files | Token-first, so most files change by class names only. |
| Custom font adds load time or a flash | Fonts ready before first screen is shown, with a system-font fallback. |
| Motion hurts list performance or accessibility | Entrance only for the first screenful, no animation during pagination, Reduce Motion honoured. |
| "Modern" drifts into slop (gradients, glow, glass everywhere) | Section 3 step 4 review; no glass, blur or gradient effects. |
| Palette is a proposal, not brand | Tokens make it a one-file change when real brand colours arrive. |

## 9. Product decisions made
- **Typeface:** Atkinson Hyperlegible, for legibility and accessibility.
- **Brand:** no Melyn brand assets exist, so the proposed palette stands. If real brand colours arrive later, they replace the tokens in one place.
- **Impeccable:** installed at project level; `PRODUCT.md` and `DESIGN.md` committed.
- **Header:** solid, no glass or blur, for the same look on both platforms and to avoid a common "AI-design" tell.

No open product items remain.
