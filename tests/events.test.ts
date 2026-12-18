import { afterEach, describe, expect, it, vi } from "vitest";
import { drain, record, reportEveryMinute } from "@/events";

describe("product events", () => {
  afterEach(() => vi.useRealTimers());

  it("are counted into one summary line, which then starts again", () => {
    record("product_viewed");
    record("product_viewed");
    record("catalog_viewed");
    expect(drain()).toBe('valxel.events {"catalog_viewed":1,"product_viewed":2}');
    expect(drain()).toBeUndefined();
  });

  it("are names only", () => {
    expect(() => record("Product Viewed")).toThrow(/lowercase words/);
    expect(() => record("a".repeat(101))).toThrow();
  });

  it("go out once a minute, and only when something happened", () => {
    vi.useFakeTimers();
    const lines: string[] = [];
    reportEveryMinute((l) => lines.push(l));
    vi.advanceTimersByTime(60_000);
    record("product_viewed");
    vi.advanceTimersByTime(60_000);
    expect(lines).toEqual(['valxel.events {"product_viewed":1}']);
  });
});
