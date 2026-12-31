/** Resolve after `ms` milliseconds. Injected into the mock API so tests can make it instant. */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
