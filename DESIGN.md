---
name: Melyn Community Notices
description: A calm, warm, trustworthy notice board where emergencies are the one loud exception.
colors:
  bg: "#F7F8F6"
  surface: "#FFFFFF"
  surface-muted: "#EDF0EC"
  border: "#E2E7E3"
  text: "#202522"
  muted: "#626A66"
  primary: "#087C75"
  primary-pressed: "#075E59"
  on-primary: "#FFFFFF"
  primary-soft: "#E3F1EF"
  danger: "#A93E35"
  danger-soft: "#FFF0EE"
  danger-badge: "#FADCD8"
  success: "#2F7D4F"
  event: "#EFF8F2"
  event-edge: "#C8E5D0"
  event-pill: "#DDF0E3"
  service: "#EDF6F5"
  service-edge: "#D2E7E4"
  service-pill: "#D9EDEA"
  emergency: "#FFF0EE"
  emergency-edge: "#F3C7C1"
  expired: "#F2F0EC"
  expired-label: "#E5E0D8"
  expired-text: "#625E57"
typography:
  title:
    fontFamily: "System (SF Pro on iOS, Roboto on Android)"
    fontSize: "28px"
    fontWeight: 700
    lineHeight: "34px"
    letterSpacing: "-0.2px"
  heading:
    fontFamily: "System (SF Pro on iOS, Roboto on Android)"
    fontSize: "20px"
    fontWeight: 700
    lineHeight: "26px"
  body:
    fontFamily: "System (SF Pro on iOS, Roboto on Android)"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: "24px"
  meta:
    fontFamily: "System (SF Pro on iOS, Roboto on Android)"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: "20px"
  caption:
    fontFamily: "System (SF Pro on iOS, Roboto on Android)"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: "16px"
rounded:
  card: "14px"
  input: "12px"
  full: "9999px"
spacing:
  gutter: "20px"
  card-gap: "12px"
  card-pad: "16px"
  touch: "44px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.input}"
    height: "44px"
  chip:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.full}"
  chip-selected:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
  notice-card-general:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.card}"
    padding: "16px"
  notice-card-event:
    backgroundColor: "{colors.event}"
  notice-card-service:
    backgroundColor: "{colors.service}"
  notice-card-emergency:
    backgroundColor: "{colors.emergency}"
  notice-card-expired:
    backgroundColor: "{colors.expired}"
  badge-high-priority:
    backgroundColor: "{colors.danger-badge}"
    textColor: "{colors.danger}"
    rounded: "{rounded.full}"
---

# Design System: Melyn Community Notices

Source of truth for the look of the app (CR-001, CR-002, CR-003). It is implemented by `src/shared/theme/tokens.ts`, which feeds `tailwind.config.ts`. Change a value there, never in a screen.

## Overview
**Creative North Star: "The Community Noticeboard"**

A well-kept noticeboard: a quiet page, clear lettering, each notice a tidy card whose colour tells you its kind at a glance, and one red flag for anything urgent. Calm, respectful, trustworthy. Warmth comes from colour, type and spacing only. No Indigenous patterns, motifs or symbols, and no illustrations.

**Key Characteristics:**
- One teal (`primary`), one text colour, one page colour on every screen.
- Cards are light: **unread** notices get the light teal-green tint, **read** ones are plain white, **emergency** keeps its red tint, **expired** is muted. A category pill (icon + label) is on every card. Colour is never the only signal.
- **Expired wins** over the category tint: a muted surface and a compact "Expired" label.
- One platform typeface (SF Pro / Roboto), weights only.
- A very light lift (faint shadow), a 1 px border per card, no blur, glass, gradient or glow.

## Colors
A calm page, one teal for action, a tint per category, one red for emergencies and priority.

### Primary
- **Primary teal** (`primary`, #087C75): selected filter chip, unread dot, buttons, links. White on it is 5.1:1.
- **Dark teal** (`primary-pressed`, #075E59): pressed states and stronger accent text (the category pill text). 7.2:1 on the page.

### Neutral
- **Page** (`bg`, #F7F8F6); **Card** (`surface`, #FFFFFF); **Subtle border** (`border`, #E2E7E3); **Muted fill** (`surface-muted`, #EDF0EC: skeletons, secondary buttons, image placeholders).
- **Main text** (`text`, #202522): 14.6:1 on the page. **Secondary text** (`muted`, #626A66): 5.2:1 on the page, at least 4.9:1 on every surface.

### Card tint (by state, then category)
| Situation | Card | Border |
|---|---|---|
| Expired (any category) | `expired` #F2F0EC | `border` #E2E7E3 |
| Emergency (read or unread) | `emergency` #FFF0EE | `emergency-edge` #F3C7C1 |
| **Unread** event, service or general | light teal-green `service` #EDF6F5 | `service-edge` #D2E7E4 |
| **Read** event, service or general | plain white `surface` #FFFFFF | `border` #E2E7E3 |

The category is always shown by the pill (icon + label), so the tint never carries it.

### Pills and badges (category icons are Ionicons outline)
| Category | Pill fill (text) | Icon |
|---|---|---|
| Event | `event-pill` #DDF0E3 (`primary-pressed`) | `calendar-outline` |
| Service | `service-pill` #D9EDEA (`primary-pressed`) | `build-outline` |
| Emergency | `danger-badge` #FADCD8 (`danger`) | `warning-outline` |
| General | outline, `muted` text | `archive-outline` |
| Any category on an expired card | outline, `expired-text` | the category's icon |

### State
- **Unread:** a small filled dot (label "Unread") and a bold title. The dot is **red (`danger`) on emergency notices only, grey (`expired-text`) on expired notices, teal (`primary`) on the rest** (high priority alone does not make it red). Read: regular weight, no dot.
- **High priority:** a "High priority" badge (alert icon) on every high-priority notice in any category. It is the **neutral (general) badge** (`surface-muted`) on every non-emergency notice, **red** (`danger` on `danger-badge`, 4.8:1) on emergency notices, and **looks like the Expired label** (`expired-label` fill, `expired-text`) on any expired notice.
- **Expired:** the `expired` surface, a compact label (clock icon + "Expired") in `expired-text` #625E57 on `expired-label` #E5E0D8. Secondary text on it is `expired-text`. **No teal text on the expired surface** (4.4:1).

### Contrast (text pairs, all at least 4.5:1)
| Pair | Ratio |
|---|---|
| `text` on page / white / event / service / emergency / expired | 14.6 / 15.6 / 14.4 / 14.2 / 14.0 / 13.7 |
| `muted` on page / white / event / service / emergency / expired | 5.2 / 5.6 / 5.1 / 5.1 / 5.0 / 4.9 |
| `primary-pressed` on event pill / service pill | 6.4 / 6.3 |
| `danger` on emergency tint / white / `danger-badge` | 5.5 / 6.1 / 4.8 |
| `expired-text` on `expired-label` / `expired` | 4.9 / 5.7 |
| `on-primary` on `primary` / `primary-pressed` | 5.1 / 7.6 |

Card edges are faint on the page (about 1.2:1), so a card's meaning always comes from its category icon and label, the dot and weight, the Expired label and the High priority badge, never from colour.

### Named Rules
**The Never Colour Alone Rule.** Category, unread, expired and priority are always also carried by an icon, a label, a dot or weight.

**The Expired Wins Rule.** An expired notice always gets the muted expired surface, whatever its category; it keeps its category pill and any priority badge (which takes the Expired-label colours), and its dot is grey.

## Typography
The **platform system font** (SF Pro on iOS, Roboto on Android). No font family is set in the app, so there is nothing to load. Weights: 400, 500, 600, 700, and "semibold" is a real 600. Atkinson Hyperlegible (CR-001 §9) was replaced by the system font on the owner's request. Tight tracking only at the largest size. Everything respects dynamic type, so no fixed heights on text containers.

### Hierarchy
- **Title** (Bold, 28/34, -0.2 tracking): screen titles such as "Notices".
- **Heading** (Bold, 20/26): notice title on detail, state headings, section headings.
- **Body** (Regular 16/24): row titles (Bold when unread), detail body, inputs.
- **Meta** (Regular 14/20): previews, department and date, summary line.
- **Caption** (Regular 12/16): category label, tags, counts.

Detail body keeps a readable measure of about 65 characters.

## Layout
4-pt grid. Screen gutters 20, 12 between cards, 16 inside a card. Touch targets are at least 44 pt (filter chips are 36 pt tall with `hitSlop`). Portrait only, single column. The list header and chip row are fixed; only the rows scroll. Safe areas are respected on every screen.

## Elevation & Depth
A very light lift (`card`: offset 0/1, blur 6, 6% `text` colour, elevation 1) plus a 1 px border. No blur, glass, gradient or glow. Cards are never nested.

## Shapes
Cards 14, inputs and buttons 12, the bottom sheet 24 on top, chips, pills and badges fully round. The detail image is an inset card with the same radius as the list cards.

## Components
- **Header.** "Notices" (Title), the unread badge (teal circle, white number: unread in the selected filter, "99+" above 99, hidden at 0), the three-dot "More actions" button and the gear "Settings" button (44 pt, labelled). No search.
- **Filter chips.** White pill with a 1 px teal border; selected is filled `primary` with white text (dark teal while pressed). Horizontally scrollable with end padding, hidden indicators, labels never clipped. Count is a quiet number.
- **Notice card.** 14 radius, 16 padding, category tint + border. Top row: the category pill (icon + label) and the High priority badge on the left; on the right the unread dot (red on emergency and high priority, teal otherwise) and/or the compact Expired label. Then the title (Body, bold while unread, 2 lines with an ellipsis), the summary (Meta, 2 lines), and the source · date line (Meta, secondary colour; wraps, never truncates).
- **Tag / badge.** Small pill: text + optional icon. Tones: neutral, danger, expired.
- **Pull to refresh.** The spinner is teal (`primary`).
- **Button.** Primary filled teal, secondary on `surface-muted`, ghost teal text, `dangerSoft` very light red with red text and a slight-red border (Log out). 44 pt minimum. Pressed: scale to 0.98 and a tone change.
- **Bottom sheet.** White, 24 px top corners, centred title, a hairline, then a full-width primary button; the disabled reason shows only at 0 unread.
- **Stale banner / errors.** A soft rounded strip on the expired surface (stale) or `danger-soft` (errors), icon + one line + a small Retry.
- **Skeleton.** Card-shaped on `surface-muted`, gentle slow shimmer that stops once content shows.
- **Undo toast.** One compact row (`text` background, white message, text action).

## Motion
Press scale to about 0.98 over 120 ms. First-screenful entrance (fade plus 8 pt rise, staggered), never on pagination or refresh. Read transition about 200 ms. Chip highlight and count 150–200 ms. Loading shimmer on skeletons and on the detail image (slow opacity pulse, stops when content shows). Toasts fade in and out (opacity only, no slide), so screen readers' focus outline stays on the drawn Undo/Retry button. Ease-out only, no bounce. All of it is off under OS Reduce Motion.

## Do's and Don'ts
### Do:
- **Do** take every colour, size, radius and duration from `tokens.ts`.
- **Do** keep text pairs at 4.5:1 or better and touch targets at 44 pt.
- **Do** keep a text or icon cue next to every colour cue.

### Don't:
- **Don't** hard-code colours (ESLint blocks it).
- **Don't** use nested cards, side-tab borders, identical card grids, gradient text, glow, bounce easing or glass.
- **Don't** add Indigenous motifs, illustrations or decorative imagery.
- **Don't** show a red badge for unread; red means urgent.
- **Don't** use teal text on the expired surface.
