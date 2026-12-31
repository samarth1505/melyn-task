const formatter = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });

/** e.g. "Dec 31, 2026, 7:45 PM" for the stale banner. */
export function formatUpdatedAt(epochMs: number): string {
  return formatter.format(new Date(epochMs));
}
