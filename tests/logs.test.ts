import { describe, expect, it } from "vitest";
import { jsonLogs, line } from "@/logs";

describe("log lines", () => {
  it("are one JSON object, with an error's type and stack but never its message", () => {
    const err = new TypeError("visitor typed secret@example.com");
    const out = JSON.parse(line("error", ["render failed", err], new Date("2026-01-01T00:00:00Z")));
    expect(out).toMatchObject({
      "@timestamp": "2026-01-01T00:00:00.000Z",
      "log.level": "error",
      "service.name": "template-site",
      message: "render failed",
      "error.type": "TypeError",
    });
    expect(out["error.stack_trace"]).toContain("logs.test.ts");
    expect(JSON.stringify(out)).not.toContain("secret@example.com");
    expect(JSON.parse(line("error", [err])).message).toBe("TypeError");
    expect(JSON.parse(line("info", [{ ready: true }, 3])).message).toBe('{"ready":true} 3');
    expect(JSON.parse(line("info", [])).message).toBe("");
  });

  it("replace what the console writes", () => {
    const lines: string[] = [];
    const target = { ...console };
    jsonLogs((l) => lines.push(l), target);
    target.log("ready");
    target.warn("slow");
    expect(lines.map((l) => JSON.parse(l)["log.level"])).toEqual(["info", "warn"]);
  });
});
