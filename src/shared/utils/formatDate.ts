/**
 * Date formatting helpers. Notices carry ISO-8601 strings (see `model/types.ts`), so
 * these parse the string and format with `Intl.DateTimeFormat`.
 */

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Built lazily and once (never at module top level, SHARED_CONTEXT §5.3): `Intl` support
// differs between runtimes, and a throw during module evaluation would crash the app on boot.
let _absoluteFormatter: Intl.DateTimeFormat | null | undefined;
function getAbsoluteFormatter(): Intl.DateTimeFormat | null {
  if (_absoluteFormatter !== undefined) return _absoluteFormatter;
  try {
    _absoluteFormatter = new Intl.DateTimeFormat(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    _absoluteFormatter = null;
  }
  return _absoluteFormatter;
}

/** e.g. "Dec 27, 2026". Returns '' for a nullish/invalid input. */
export function formatDate(iso: string | null | undefined): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const formatter = getAbsoluteFormatter();
  if (formatter) return formatter.format(date);
  // Plain-JS fallback in the same shape as the Intl output.
  return `${MONTHS[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
}

const DIVISIONS: { amount: number; unit: Intl.RelativeTimeFormatUnit }[] = [
  { amount: 60, unit: 'seconds' },
  { amount: 60, unit: 'minutes' },
  { amount: 24, unit: 'hours' },
  { amount: 7, unit: 'days' },
  { amount: 4.34524, unit: 'weeks' },
  { amount: 12, unit: 'months' },
  { amount: Number.POSITIVE_INFINITY, unit: 'years' },
];

// Hermes (Expo Go SDK 58) ships `Intl.DateTimeFormat` but NOT `Intl.RelativeTimeFormat`,
// so constructing it eagerly at module load crashed the app on boot (any importer of this
// file). Construct it lazily and only once, and treat an unavailable/misbehaving
// implementation as "no relative formatter" so callers fall back to an absolute date
// instead of throwing.
let _relativeFormatter: Intl.RelativeTimeFormat | null | undefined;
function getRelativeFormatter(): Intl.RelativeTimeFormat | null {
  if (_relativeFormatter !== undefined) return _relativeFormatter;
  try {
    _relativeFormatter =
      typeof Intl !== 'undefined' && typeof Intl.RelativeTimeFormat === 'function'
        ? new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' })
        : null;
  } catch {
    _relativeFormatter = null;
  }
  return _relativeFormatter;
}

/** English fallback for runtimes without `Intl.RelativeTimeFormat`. Past times only. */
function formatRelativeEnglish(then: number, now: number): string {
  const seconds = (now - then) / 1000;
  if (Math.abs(seconds) < 30) return 'just now';
  if (seconds > 0) {
    const minutes = Math.round(seconds / 60);
    if (minutes < 60) return `${Math.max(1, minutes)} min ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} h ago`;
    const days = Math.floor(hours / 24);
    if (days < 7) return `${days} d ago`;
  }
  return formatDate(new Date(then).toISOString());
}

/**
 * Relative time from `iso` to `now`, e.g. "2 hours ago" / "just now".
 * Used by the Stats screen for "last successful sync".
 */
export function formatRelativeTime(
  iso: string | number | null | undefined,
  now: number = Date.now(),
): string {
  if (iso == null) return '';
  const then = typeof iso === 'number' ? iso : new Date(iso).getTime();
  if (Number.isNaN(then)) return '';

  const formatter = getRelativeFormatter();
  // No RelativeTimeFormat (e.g. Hermes): hand-rolled English strings.
  if (!formatter) return formatRelativeEnglish(then, now);

  let duration = (then - now) / 1000;
  if (Math.abs(duration) < 30) return 'just now';

  for (const division of DIVISIONS) {
    if (Math.abs(duration) < division.amount) {
      return formatter.format(Math.round(duration), division.unit);
    }
    duration /= division.amount;
  }
  return '';
}

/**
 * Compact date for list rows and banners: relative up to 7 days ("just now", "5 min ago",
 * "2 h ago", "3 d ago"), then absolute ("Dec 18, 2026"). English, hand-rolled so it reads
 * the same on every runtime (Hermes has no `Intl.RelativeTimeFormat`). Detail keeps the
 * full absolute `formatDate`.
 */
export function formatNoticeDate(
  iso: string | number | null | undefined,
  now: number = Date.now(),
): string {
  if (iso == null) return '';
  const then = typeof iso === 'number' ? iso : new Date(iso).getTime();
  if (Number.isNaN(then)) return '';
  return formatRelativeEnglish(then, now);
}
