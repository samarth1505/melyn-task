---
name: Melyn Community Notices
description: A calm, warm, trustworthy notice board where emergencies are the one loud exception.
colors:
  bg: "#FAF7F2"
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
  card: "16px"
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
  notice-card-emergency:
    backgroundColor: "{colors.danger-wash}"
  notice-card-priority:
    backgroundColor: "{colors.accent-wash}"
  tag-emergency:
    backgroundColor: "{colors.danger-soft}"
    textColor: "{colors.danger}"
    rounded: "{rounded.full}"
  tag-priority:
    backgroundColor: "{colors.accent-soft}"
    textColor: "{colors.accent}"
    rounded: "{rounded.full}"
---

# Design System: Melyn Community Notices

Source of truth for the look of the app (CR-001). It is implemented by `src/shared/theme/tokens.ts`, which feeds `tailwind.config.ts`. Change a value there, never in a screen.

## Overview
**Creative North Star: "The Community Noticeboard"**

A well-kept noticeboard in a community hall: warm paper, clear lettering, everything in its place, and one red card pinned where nobody can miss it. The app should feel calm, respectful and trustworthy. Warmth comes from colour, type and spacing only. There are no patterns, motifs or symbols borrowed from Indigenous art, and no illustrations.

Emergency is the one exception to the calm. It alone may be saturated, so it stays the loudest thing on screen. High priority is a quieter second voice. Everything else recedes.

**Key Characteristics:**
- Warm off-white ground, white cards, deep river-teal actions.
- One typeface: the platform system font (SF Pro on iOS, Roboto on Android), so the app feels native and follows the OS text-size settings.
- Depth through tone plus one very soft shadow. No hairline-plus-shadow combos.
- One marker set per row (tag plus tint). Never three signals at once.
- Motion is short, ease-out and optional.

## Colors
A warm neutral ground, one teal for action, one amber for priority, one red for emergency and errors.

### Primary
- **Deep River Teal** (#1E6B66): buttons, selected chip, unread dot, links and text actions. White on it is 6.3:1.

### Secondary
- **Ochre Brown** (`accent`, #9A4A07): high-priority (non-emergency) tag and its soft tint, the stale banner.
- **Signal Red** (`danger`, #B42318): emergency tag, error text, destructive buttons.
- **Quiet Green** (`success`, #2F7D4F): positive confirmation only.

### Neutral
- **Warm Paper** (`bg`, #FAF7F2): app background and solid headers.
- **Card White** (`surface`, #FFFFFF): cards, inputs, stat rows.
- **Warm Stone** (`surface-muted`, #F1ECE4): skeletons, chips at rest, secondary buttons, failed-image placeholder.
- **Clay Line** (`border`, #E7DFD3): hairlines, used sparingly (inputs, dividers).
- **Charcoal Brown** (`text`, #2B2622): primary text, 14:1 on `bg`.
- **Weathered Brown** (`muted`, #6B6258): secondary text, read titles, meta, 5.6:1 on `bg`.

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
Tonal layering first: white card on warm ground. One shadow, `card`: offset 0/4, blur 16, 6% `text` colour, elevation 1. It is never paired with a border, and cards are never nested.

### Named Rules
**The No Glass Rule.** No blur, frosted glass, gradients, glow or gradient text, so iOS and Android look the same.

## Shapes
Cards 16, inputs and buttons 12, chips and tags fully round. The detail image is an inset card: 20 pt gutters, a small gap under the header, and all four corners at 16 (the same radius as the list cards); its loading placeholder, failed state and skeleton share that shape. No side-tab accent borders.

## Components
- **Button.** Primary is filled teal, secondary sits on `surface-muted`, ghost is teal text. 44 pt minimum. Pressed: scale to 0.98 and a tone change (not opacity only).
- **Chip.** Pill on `surface-muted`; selected is filled teal. The unread count is a quiet number inside the chip, hidden at 0, capped at "99+". No red badge.
- **Notice card.** White, 16 radius, soft shadow. Category label (muted caption) above a 2-line title, then the preview, then department and date. Unread: Bold title and a small teal dot. Read: Regular muted title, no dot. Emergency: danger tag with an alert icon plus a faint danger tint. Other high priority: the same in `accent`. Expired: muted, with an "Expired" tag.
- **Tag.** Small pill, text plus an optional icon.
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
