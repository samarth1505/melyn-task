// Built lazily and once, never at module top level (SHARED_CONTEXT §5.3).
let _formatter: Intl.DateTimeFormat | null | undefined;
function getFormatter(): Intl.DateTimeFormat | null {
  if (_formatter !== undefined) return _formatter;
  try {
    _formatter = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });
  } catch {
    _formatter = null;
  }
  return _formatter;
}

/** e.g. "Dec 31, 2026, 7:45 PM" for the stale banner. */
export function formatUpdatedAt(epochMs: number): string {
  const date = new Date(epochMs);
  return getFormatter()?.format(date) ?? date.toLocaleString();
}
