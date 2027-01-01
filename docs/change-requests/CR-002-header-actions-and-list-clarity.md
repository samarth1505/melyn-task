# CR-002: Header actions, unread badge and list clarity

Status: Draft v1 for engineering lead review
Type: Change request against [`PRD.md`](../../PRD.md), building on [`CR-001-visual-polish.md`](./CR-001-visual-polish.md)
Scope intent: small; planning, sequencing and task breakdown are the engineering lead's call.

**Relationship to CR-001:** where the two overlap, CR-002 wins. It replaces the CR-001 list header summary line ("N unread") and the quiet "Mark all as read" text action (CR-001 section 5.1), and it refines the card colours in CR-001 section 4. Everything else in CR-001 stays.

---

## 1. Why

- The header currently shows two text links, "Stats" and "Log out". They are small, read as clutter, and put a destructive action (Log out) where it is easy to hit by accident.
- The list carries a row of text ("You have 11 unread notifications" plus "Mark all as read") above the notices. It costs vertical space and pushes the notices down.
- On the list, cards blend into the page background, and the difference between high-priority, unread, read and emergency notices is too subtle. The UI should feel professional, crisp and sharp.

## 2. Goals and non-goals

**Goals**
- A cleaner header with two compact icon actions.
- Unread count shown at a glance next to the screen title.
- Clearer visual difference between notice states, with a sharper, more professional look.
- A more compact Undo toast.

**Non-goals**
- No change to data, API, read-state storage, paging, filtering or authentication behaviour.
- No new screens. The existing Stats page is reused as the Settings page.
- The "Clear" action is out of scope (see section 7, future scope).
- All CR-001 guardrails still apply: accessibility, Reduce Motion, no Indigenous patterns or motifs, no glass, blur or gradient effects.

## 3. Requirements

### 3.1 Header on the Notices screen
- **Remove** the two text links "Stats" and "Log out".
- **Right side of the header: two icon buttons**, in this order: a **more (three dots)** icon, then a **settings (gear)** icon.
  - The settings icon sits where "Log out" sits today, and the three-dot icon where "Stats" sits today.
- Each icon button has a 44 pt touch target and an accessible label ("More actions", "Settings").

### 3.2 Three-dot menu: bottom sheet
- Tapping the three-dot icon opens a **bottom sheet**.
- The sheet contains **one action for now: "Mark all as read"**.
- Behaviour is unchanged from the PRD: it marks every notice in the **currently selected category** as read, including notices on pages not yet loaded. It is disabled, with a short explanation, when the selected category has nothing unread.
- After the action, the sheet closes and the Undo toast appears (see 3.6).
- The sheet can be dismissed by swiping down, tapping outside it, or the system back gesture. It respects safe areas and large text sizes.

### 3.3 Settings icon: Settings page
- Tapping the settings icon opens the **existing Stats page**, now presented as the **Settings** page. All of its current content and controls stay as they are.
- **Log out** moves to the **end of the page**, below the existing content, as a clearly separate, full-width button so it cannot be hit by accident while scrolling.
- Log out behaves as today (read state and cached notices are kept for that user).
- The page title reads "Settings".

### 3.4 Notices screen: remove the unread summary row
- **Remove** the row that shows the unread summary text and the Mark all as read action. The list starts directly with the category chips.
- **Unread badge:** a small **circle with a number** sits just to the right of the "Notices" title, with a small gap.
  - It shows the **total unread count across all categories**, regardless of the selected chip.
  - Shows **99+** when the count is above 99.
  - Hidden when the count is 0.
  - Updates immediately when a notice is opened, when Mark all as read runs, and when Undo is used.
  - Its accessible label reads, for example, "11 unread notices". Colour is not the only signal: the number is always visible.

### 3.5 List clarity: colour and card states
Goal: every notice card visibly separates from the page background, and each state is distinguishable at a glance while the whole UI looks crisp, sharp and professional.

**Card states (most to least prominent)**

| State | Treatment (proposal) |
|---|---|
| Emergency | Light red tint with a red-toned edge, red tag. The loudest card on screen. |
| High priority (not emergency) | Light warm amber tint with an amber-toned edge, amber tag. Clearly **different from emergency**. |
| Unread | **Lighter shade of the app's green (teal)** as the card background, with a soft teal edge, semibold title and the unread dot. |
| Read | Plain white card with a crisp neutral edge and regular-weight, softer text. |
| Expired | Quieter card (slightly off-white) with a neutral edge, muted text and the "Expired" tag. Still visibly a card, not merged into the background. |

- **Precedence when states combine:** emergency, then high priority, then unread, then read. A high-priority or emergency notice that is unread keeps its priority tint, and its unread state is still shown by the dot and the semibold title. So unread is never colour-only.
- **Page background:** a slightly deeper warm neutral than today, so white and tinted cards clearly stand off it. Expired and read cards must also read as separate from the background.
- **Crisp and sharp look:** 1 px defined card edges, slightly tighter corner radius than CR-001, consistent internal padding, consistent tag shapes, and shadows reduced to a very light lift or removed. No blurry or heavy shadows.
- Priority and state are never conveyed by colour alone (tag text, icon, dot and weight remain).

**Proposed values** (all text pairs checked at 4.5:1 or better; final tuning in the design review):

| Token | Proposed |
|---|---|
| Page background | `#EEEAE2` |
| Read / normal card | `#FFFFFF`, edge `#DDD5C8` |
| Unread card | `#E3F0EE`, edge `#B9D6D2` |
| Expired card | `#F7F5F0`, edge `#DDD5C8` |
| High priority card | `#FBF0DC`, edge `#E8C98A`, tag `#8A4205` |
| Emergency card | `#FBE9E7`, edge `#E3A7A0`, tag `#B42318` |

Primary text `#2B2622` and secondary text `#6B6258` stay as in CR-001.

### 3.6 Undo toast: compact single row
- Today the Undo action drops onto a second line. The toast must be **one row**: message on the left, **Undo** on the right.
- The toast is **shorter vertically** than today (smaller padding, single line of text).
- Message is short enough to fit one line at normal text size (for example "12 marked as read"). At very large text sizes it may wrap, but Undo stays reachable.
- Duration, Undo behaviour and Reduce Motion handling are unchanged.

## 4. Accessibility (must not regress)
- 44 pt touch targets on both header icons and the sheet action; labels on all icons.
- All text keeps at least 4.5:1 contrast on every card state.
- The badge, priority and unread/read state are not colour-only.
- The bottom sheet and toast are announced to screen readers; focus returns to the three-dot button when the sheet closes.
- Works at the largest dynamic type size; Reduce Motion respected for the sheet and toast animations.

## 5. Acceptance criteria
1. The header shows a three-dot icon and a settings icon in place of "Stats" and "Log out". No text links remain there.
2. Three-dot opens a bottom sheet with "Mark all as read" only. It acts on the current category and shows an Undo toast.
3. Settings icon opens the Stats page titled "Settings"; its existing content is unchanged and **Log out** is the last element on the page.
4. The unread summary row is gone; the list starts with the chips.
5. A circle badge sits right of the "Notices" title showing the total unread count, shows "99+" above 99, and is hidden at 0. It updates on open, Mark all as read and Undo.
6. Emergency, high-priority, unread, read and expired cards are all visibly different from each other and from the page background, including read and expired cards.
7. Unread cards use the lighter teal shade; priority cards keep the priority tint, with unread shown by dot and weight.
8. The Undo toast is a single row and shorter than before; Undo still works.
9. No change to data, state, API or navigation behaviour beyond the new entry points; existing tests pass or are updated only where UI elements moved.
10. Checked on iOS and Android at default and largest text sizes.

## 6. Risks

| Risk | Mitigation |
|---|---|
| Mark all as read is now a hidden action and members may not find it | The unread badge stays visible; keep the sheet label plain; review discoverability after first use. |
| Log out moved two taps deep | Intended: it avoids accidental logout. Confirm the path is obvious in review. |
| Many tints could feel busy | Keep the palette to the five states above; review on a full list, not a single card. |
| Low luminance difference between card and background on some screens | Rely on the 1 px edge as well as the tint; check on a low-brightness device. |
| Settings page now carries developer controls (failure switch, test error) | Keep them under their existing "Developer" heading, visually separate from Log out. |

## 7. Future scope (not in this CR)
- **"Clear" action in the three-dot sheet.** Raised during scoping. The app has no chats, so the meaning was unclear and it was removed. If wanted later, it needs a product definition first (for example: reset notices to unread, or clear the saved offline copy) and its own CR. Recorded here so it appears in the engineering roadmap.
- Further actions can be added to the sheet over time (for example filters or sort).

## 8. Product decisions made
- Unread badge counts **all** unread notices, not just the selected filter.
- Mark all as read keeps the **current-filter** scope and Undo.
- Settings page reuses the Stats page; Log out sits at its end.
- The "Clear" action is removed from this CR and logged as future scope.

No open product items remain.
