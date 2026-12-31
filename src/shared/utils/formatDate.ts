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

let _relativeFormatter: Intl.RelativeTimeFormat | null = null;
const getRelativeFormatter = () =>
  (_relativeFormatter ??= new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' }));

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

  let duration = (then - now) / 1000;
  if (Math.abs(duration) < 30) return 'just now';

  for (const division of DIVISIONS) {
    if (Math.abs(duration) < division.amount) {
      return getRelativeFormatter().format(Math.round(duration), division.unit);
    }
    duration /= division.amount;
  }
  return '';
}
