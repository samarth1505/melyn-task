# Product

<!-- impeccable:product-schema 1 -->

## Platform

adaptive

## Users
Members of First Nations communities using the Melyn mobile app to read notices from their community: emergency alerts, events, service announcements and general updates. They range widely in age, eyesight and reading comfort, often hold the phone one-handed, and frequently have poor signal. Secondary audience: Melyn engineers who review the code and ask for a small live change on a call.

## Product Purpose
Help a member see what is new and what is urgent within about a second, and keep that information readable offline. Success: emergencies are never missed, read state is trustworthy, and stale data is clearly labelled.

## Positioning
A community-first notice board, not a social feed: no engagement mechanics, no algorithmic ordering. Urgent first, calm everywhere else.

## Operating Context
- React Native (Expo SDK 58, Expo Go) on iOS and Android, portrait only, one screen per job: Login, Notices list, Notice detail, Stats.
- In-app mock API over `src/data/notices.json` (45 notices) with delays and injected failures, so loading, empty, error and stale states are real, frequent states.
- Styling through NativeWind driven by one token file, `src/shared/theme/tokens.ts`.

## Capabilities and Constraints
- Presentation-only change request (CR-001): no behaviour, data, API, navigation or state changes. All PRD acceptance criteria still hold.
- No dark mode, no localization, no new screens, no custom illustration set.
- No Indigenous patterns, motifs, art or symbols unless supplied and approved by the community. Warmth comes from colour, type and spacing only.
- No Melyn brand assets exist; the palette is a proposal, replaceable in one file (the tokens).
- Haptics are out of scope for now (listed under "With more time" in the README).

## Brand Commitments
Tone: calm, respectful, community-first. Emergency is the only exception and the only place a strong, saturated treatment is allowed.

## Evidence on Hand
`notices.json` (45 notices, including edge cases: long title, empty body, broken image, expired, future-dated). No brand guidelines, logos or photography. Do not fabricate testimonials or community imagery.

## Product Principles
1. Urgent first: emergency stays the loudest thing on screen; everything else is quiet.
2. Calm by default: depth from tone and a very soft shadow, not borders, glass, gradients or glow.
3. Legible for everyone: the native system font, body 16 or larger, dynamic type respected, text pairs at least 4.5:1.
4. Never colour alone: priority, read, expired and emergency are also carried by text, shape or weight.
5. Motion confirms, never decorates: short ease-out only, and off under Reduce Motion.

## Accessibility & Inclusion
WCAG AA text contrast (4.5:1; large text 3:1), 44 pt touch targets, screen-reader labels, roles and live regions kept, layout holds at the largest dynamic type, Reduce Motion respected, poor-signal states (stale banner, retry) always explained in plain language.
