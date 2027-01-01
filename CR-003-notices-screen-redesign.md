# CR-003: Notices screen redesign

Source: the PM's request, committed unchanged. Decisions taken on top of it are in `DESIGN.md` and `docs/HLD.md` (search is left out; category colours; high-priority badge on every high-priority notice; Ionicons).

Improve the mobile Notices screen in the existing app. Use the attached screenshots as a reference for the current layout and content, and use the accompanying redesign image as the visual direction.

Aim for a crisp, professional, eye-pleasing interface. Keep the existing app's behavior and data intact while improving the presentation.

**Color palette**
- Primary teal: `#087C75`: selected filter, unread dot, and primary accents
- Dark teal: `#075E59`: pressed states and stronger accent text
- Main text: `#202522`
- Secondary text: `#626A66`
- Page background: `#F7F8F6`
- Card background: `#FFFFFF`
- Subtle border: `#E2E7E3`
- Event tint: `#EFF8F2`; event border: `#C8E5D0`
- Service tint: `#EDF6F5`; service border: `#D2E7E4`
- Emergency tint: `#FFF0EE`; emergency border: `#F3C7C1`; emergency text/icon: `#A93E35`
- Expired surface: `#F2F0EC`; expired label: `#E5E0D8`; expired text: `#625E57`

Use these as a restrained starting palette and keep text contrast accessible. Avoid using color as the only way to communicate a notice category or state.

**Icons**
Use the project's existing icon library if it has one. If it uses Lucide, use these icons; otherwise choose the closest equivalent from the installed library. Keep icons consistent in stroke weight and size. Don't use emoji as UI icons.
- Search: `Search`
- Settings: `Settings`
- Event category: `CalendarDays`
- Service category: `Wrench`
- Emergency category: `TriangleAlert`
- General category: `Archive`
- Unread status: a small filled circle, with an accessible label such as "Unread"
- Expired status: a small `Clock3` icon beside the "Expired" label, if it fits without adding clutter

**Layout and behavior**
- Create a clear header with the "Notices" title, notice count, and easy-to-recognize search and settings actions.
- Make the category filters easy to scan and horizontally scrollable on narrow screens. Keep the selected filter visually distinct, and prevent chips or their labels from being awkwardly clipped.
- Give notice cards consistent padding, spacing, corner radius, and typography. Make the title, summary, category, source, and date easy to distinguish.
- Use restrained color to distinguish categories. Keep emergency notices noticeable without making the full screen feel alarm-heavy.
- Show unread status clearly and consistently.
- Make expired notices visibly expired with a compact label and muted colors. Keep their text readable; avoid dim overlays or heavy gray treatment.
- Check the layout on small screens and with long titles and descriptions. Avoid accidental truncation where possible, and make any intentional truncation feel consistent.
- Preserve accessibility: readable contrast, comfortable tap targets, and clear labels for icon-only actions.

Inspect the existing implementation first, then make the UI changes in the project's current framework and design conventions. Don't replace working notice interactions or invent new product behavior. When finished, summarize the files changed and any layout decisions that need review.
