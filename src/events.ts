/**
 * Product events: what a feature's goal counts (its PRD's Instrumentation section names them).
 * Pages record them on the server as they render, and once a minute the counts go out as one log
 * line the SDLC tool counts in staging: `valxel.events {"product_viewed":12}`.
 *
 *   record("product_viewed");
 *
 * Names only, never who: a name that isn't lowercase words joined by _ or . is a mistake in the
 * code and throws.
 */
const NAME = /^[a-z][a-z0-9_]*(\.[a-z0-9_]+)*$/;
const counts = new Map<string, number>();

export function record(event: string): void {
  if (event.length > 100 || !NAME.test(event)) {
    throw new Error(`Event names are lowercase words joined by _ or . (product_viewed): ${event}`);
  }
  counts.set(event, (counts.get(event) ?? 0) + 1);
}

/** The summary line since the last call (undefined when nothing happened), and the counts start again. */
export function drain(): string | undefined {
  if (counts.size === 0) return undefined;
  const line =
    "valxel.events " + JSON.stringify(Object.fromEntries([...counts].sort(([a], [b]) => a.localeCompare(b))));
  counts.clear();
  return line;
}

let timer: ReturnType<typeof setInterval> | undefined;

export function reportEveryMinute(write: (line: string) => void = console.info): void {
  timer ??= setInterval(() => {
    const line = drain();
    if (line) write(line);
  }, 60_000).unref();
}
