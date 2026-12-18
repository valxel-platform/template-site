/**
 * The server's log lines as JSON, one object a line, the way the platform's alert rules read them:
 * `@timestamp`, `log.level`, `message`, and an error's type and stack under `error.type` and
 * `error.stack_trace`. Next and the site write through `console`; this wraps it once at start
 * (instrumentation.ts). An error's message isn't logged: it can echo what a visitor sent.
 */
import { COMPONENT } from "./component";

type Write = (line: string) => void;

export function line(level: string, args: unknown[], now: Date = new Date()): string {
  const error = args.find((a): a is Error => a instanceof Error);
  const text = args
    .filter((a) => !(a instanceof Error))
    .map((a) => (typeof a === "string" ? a : JSON.stringify(a)))
    .join(" ");
  return JSON.stringify({
    "@timestamp": now.toISOString(),
    "log.level": level,
    "service.name": COMPONENT,
    message: text || (error ? error.name : ""),
    ...(error
      ? { "error.type": error.name, "error.stack_trace": (error.stack ?? "").split("\n").slice(1).join("\n") }
      : {}),
  });
}

export function jsonLogs(
  out: Write = (l) => process.stdout.write(l + "\n"),
  target: Console = console,
): void {
  for (const level of ["debug", "info", "log", "warn", "error"] as const) {
    target[level] = (...args: unknown[]) => out(line(level === "log" ? "info" : level, args));
  }
}
