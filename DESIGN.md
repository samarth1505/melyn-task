---
name: Melyn Community Notices
description: A calm, warm, trustworthy notice board where emergencies are the one loud exception.
colors:
  bg: "#FFFFFF"
  surface: "#FFFFFF"
  surface-muted: "#F1ECE4"
  border: "#E7DFD3"
  text: "#2B2622"
  muted: "#6B6258"
  primary: "#1E6B66"
  on-primary: "#FFFFFF"
  accent: "#9A4A07"
  danger: "#B42318"
  success: "#2F7D4F"
  accent-soft: "#F3E9E1"
  accent-wash: "#F7F1EB"
  danger-soft: "#F6E5E3"
  danger-wash: "#F9EDED"
  primary-soft: "#E4EDED"
  unread: "#F1F7F1"
  unread-edge: "#BDD9BD"
  card-read: "#F2F2F2"
  read-edge: "#C9C9C9"
  expired: "#B3B3B3"
  expired-edge: "#8A8A8A"
  priority-text: "#8A4205"
  emergency: "#F8E9E8"
  emergency-edge: "#E5ADA9"
  tag-muted: "#DEDAD3"
  tag-danger: "#F3D3CF"
  black: "#000000"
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
  card: "12px"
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
  button-secondary:
    backgroundColor: "{colors.surface-muted}"
    textColor: "{colors.text}"
    rounded: "{rounded.input}"
    height: "44px"
  chip:
    backgroundColor: "{colors.surface-muted}"
    textColor: "{colors.text}"
    rounded: "{rounded.full}"
    height: "44px"
  chip-selected:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
  notice-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.card}"
    padding: "16px"
  notice-card-unread:
    backgroundColor: "{colors.unread}"
  notice-card-read:
    backgroundColor: "{colors.card-read}"
  notice-card-expired:
    backgroundColor: "{colors.expired}"
  notice-card-priority:
    backgroundColor: "{colors.emergency}"
  tag-emergency:
    backgroundColor: "{colors.tag-danger}"
    textColor: "{colors.danger}"
    rounded: "{rounded.full}"
---

# Design System: Melyn Community Notices

Source of truth for the look of the app (CR-001, refined by CR-002). It is implemented by `src/shared/theme/tokens.ts`, which feeds `tailwind.config.ts`. Change a value there, never in a screen.

## Overview
**Creative North Star: "The Community Noticeboard"**

A well-kept noticeboard in a community hall: warm paper, clear lettering, everything in its place, and one red card pinned where nobody can miss it. The app should feel calm, respectful and trustworthy. Warmth comes from colour, type and spacing only. There are no patterns, motifs or symbols borrowed from Indigenous art, and no illustrations.

Red is the one exception to the calm: every high-priority notice (emergency or not) is a red tile, so it stays the loudest thing on screen. Everything else recedes, and expired notices go grey.

**Key Characteristics:**
- White ground, soft-shadowed tiles (light-teal unread with a teal dot, whiter read, red high priority, grey expired, each with a border of its own family), deep river-teal actions.
- One typeface: the platform system font (SF Pro on iOS, Roboto on Android), so the app feels native and follows the OS text-size settings.
- Depth through a 1 px border in the tile's colour family plus a soft, low shadow.
- Every state pairs a tint with a text, icon or weight cue. Never colour alone.
- Motion is short, ease-out and optional.

## Colors
A white ground, one teal for action, one red for high priority and errors. Amber survives only as the detail screen's non-emergency priority tag and the stale banner.

### Primary
- **Deep River Teal** (#1E6B66): buttons, selected chip, unread dot, links and text actions. White on it is 6.3:1.

### Secondary
- **Ochre Brown** (`accent`, #9A4A07): the detail screen's non-emergency priority tag, the stale banner.
- **Signal Red** (`danger`, #B42318): emergency tag, error text, destructive buttons.
- **Quiet Green** (`success`, #2F7D4F): positive confirmation only.

### Neutral
- **White** (`bg`, #FFFFFF): app background and solid headers (CR-002 review). Tiles lift off it with a shadow.
- **Card White** (`surface`, #FFFFFF): cards, inputs, stat rows.
- **Warm Stone** (`surface-muted`, #F1ECE4): skeletons, secondary buttons, failed-image placeholder.
- **Clay Line** (`border`, #E7DFD3): inputs and dividers. The bottom sheet is white (`surface`) with 24 px top corners.
- **Charcoal Brown** (`text`, #2B2622): primary text, 13.3:1 on `bg`.
- **Weathered Brown** (`muted`, #6B6258): secondary text, read titles, meta, 5.3:1 on `bg`.

### Notice tile states (CR-002)
Tiles sit on the white page with a tint, a 1 px border (a darker shade of its fill) and a soft shadow. Precedence: **expired**, unread high priority, unread, read. Every **unread** high-priority notice is red (emergency or not). Once it has been read its tile goes back to the read look and only the red "High priority" tag stays. Expired is always grey, even for a priority notice, which keeps its red tag. Unread is a very light green tint with a darker-green border, the the teal dot and a semibold title; an unread priority tile stays red and shows unread through the dot and weight.

| State | Fill | Border (a darker shade of the fill) |
|---|---|---|
| Expired | `expired` #B3B3B3 | `expired-edge` #8A8A8A |
| Unread high priority | `emergency` #F8E9E8 (10% `danger` over white) | `emergency-edge` #E5ADA9 |
| Unread | `unread` #F1F7F1 | `unread-edge` #BDD9BD |
| Read | `card-read` #F2F2F2 | `read-edge` #C9C9C9 |

All text on a tile (category, title, preview, meta) is `black` #000000 (10.6:1 on the darkest tile, the grey expired one); hierarchy comes from size and weight. The priority and Expired tags keep their own colours.

The Settings cards use the light-teal `unread-edge` border. Tags: the "High priority" badge is `danger` on `tag-danger` #F3D3CF (4.7, a shade darker than the tile) with a `emergency-edge` border; `danger` on `danger-soft` 5.4 for banners, `text` on `tag-muted` #DEDAD3 (neutral and "Expired") 10+. The amber `accent` tag tone (`priority-text` #8A4205 on `accent-soft` 6.1) remains only on the detail screen. `primary` on a tile is at least 5.1.

Tints (`accent-soft` 12%, `accent-wash` 8%, `danger-soft` 12%, `danger-wash` 8%, `primary-soft` 12%) are solid colours precomputed over `surface`, so contrast can be checked.

### Named Rules
**The One Loud Voice Rule.** Only emergency may use a saturated fill or strong colour. If two things on a screen are loud, one of them is wrong.

**The Never Colour Alone Rule.** Priority, read, expired and emergency are always also carried by text, an icon, shape or weight.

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
4-pt grid. Screen gutters 20, 12 between cards, 16 inside a card. Touch targets are at least 44 pt. Portrait only, single column. The list header and chip row are fixed; only the rows scroll. Safe areas are respected on every screen.

## Elevation & Depth
One shadow, `card`: offset 0/4, blur 10, 16% `text` colour, elevation 5 (clearly visible, no glow), used on tiles, chips, Settings cards and buttons, plus the 1 px state border. Fill and border come from the tile's state (above). Cards are never nested.

### Named Rules
**The No Glass Rule.** No blur, frosted glass, gradients, glow or gradient text, so iOS and Android look the same.

## Shapes
Cards 12 (CR-002), inputs and buttons 12, chips and tags fully round. The detail image is an inset card: 20 pt gutters, a small gap under the header, and all four corners at 12 (the same radius as the list cards); its loading placeholder, failed state and skeleton share that shape. No side-tab accent borders.

## Components
- **Button.** Primary is filled teal, secondary sits on `surface-muted`, ghost is teal text, `dangerSoft` is a very light red with red text (Log out). 44 pt minimum. Pressed: scale to 0.98 and a tone change (not opacity only).
- **Chip.** White pill with a 1 px teal border and the card shadow; selected is filled teal. 36 pt tall with `hitSlop`, so the touch target stays 44 pt. The unread count is a quiet number inside the chip, hidden at 0, capped at "99+". No red badge.
- **Notice card.** 12 radius, state tint and border per the table above, soft shadow. Category label (muted caption) above a 2-line title, then the preview, then department and date. Unread: semibold title and a small teal dot. Read: Regular muted title, no dot. Unread high priority (emergency or not): red tile and a danger badge with an alert icon; once read, the read tile keeps the badge. Expired: grey tile, muted title and an "Expired" tag (plus the red priority tag if it has one).
- **Tag.** Small soft-filled pill (`danger-soft` or `tag-muted`), text plus an optional icon.
- **Bottom sheet.** System-style: white, 24 px top corners, a centred title, a hairline, one line saying what the action does, then a full-width primary button ("Mark all as read"; disabled with the explanation at 0 unread).
- **Stale banner.** A soft rounded `accent-soft` strip with an icon, one line and a small Retry.
- **Empty and error states.** A calm icon, one line and one action. No illustrations.
- **Skeleton.** Matches the card shape, on `surface-muted`, gentle slow shimmer that stops once content shows.
- **Detail image.** Inset 2:1 card, all four corners at 16. While the image loads the box shimmers (the same skeleton pulse: slow, opacity only, no gradient sweep); the shimmer is removed when the image loads or fails and stays still under Reduce Motion. Failure: `surface-muted`, an image icon and "Image unavailable", same shape.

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
