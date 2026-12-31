/**
 * Date formatting helpers. Notices carry ISO-8601 strings (see `model/types.ts`), so
 * these parse the string and format with `Intl.DateTimeFormat`.
 */

const absoluteFormatter = new Intl.DateTimeFormat(undefined, {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
});

/** e.g. "Dec 27, 2026". Returns '' for a nullish/invalid input. */
export function formatDate(iso: string | null | undefined): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return absoluteFormatter.format(date);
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
  // No RelativeTimeFormat (e.g. Hermes): fall back to an absolute date.
  if (!formatter) return formatDate(new Date(then).toISOString());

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
