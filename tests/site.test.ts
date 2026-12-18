import type { EvaluationContext, JsonValue, Provider, ResolutionDetails } from "@openfeature/server-sdk";
import { afterEach, describe, expect, it } from "vitest";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { feature, flagProvider, resetFlags } from "@/flags";

describe("search engines", () => {
  it("index production only", () => {
    expect(robots({ ENVIRONMENT: "staging" })).toEqual({ rules: { userAgent: "*", disallow: "/" } });
    expect(robots({})).toEqual({ rules: { userAgent: "*", disallow: "/" } });
    expect(robots({ ENVIRONMENT: "production", SITE_URL: "https://shop.example.com" })).toEqual({
      rules: { userAgent: "*", allow: "/" },
      sitemap: "https://shop.example.com/sitemap.xml",
    });
  });

  it("find every product in the sitemap", async () => {
    expect((await sitemap("https://shop.example.com")).map((e) => e.url)).toEqual([
      "https://shop.example.com/",
      "https://shop.example.com/products/field-notebook",
      "https://shop.example.com/products/trail-bottle",
    ]);
  });
});

class Fixed implements Provider {
  readonly metadata = { name: "fixed" };
  readonly runsOn = "server" as const;
  constructor(private readonly on: Set<string>) {}
  async resolveBooleanEvaluation(key: string): Promise<ResolutionDetails<boolean>> {
    return { value: this.on.has(key) };
  }
  async resolveStringEvaluation(_: string, d: string): Promise<ResolutionDetails<string>> {
    return { value: d };
  }
  async resolveNumberEvaluation(_: string, d: number): Promise<ResolutionDetails<number>> {
    return { value: d };
  }
  async resolveObjectEvaluation<T extends JsonValue>(
    _: string,
    d: T,
    __?: EvaluationContext,
  ): Promise<ResolutionDetails<T>> {
    return { value: d };
  }
}

describe("flags", () => {
  afterEach(() => resetFlags());

  it("are off without a flag server", async () => {
    expect(flagProvider({})).toBeUndefined();
    expect(await feature("shop.gift-cards", undefined)).toBe(false);
  });

  it("read the product's Flipt", async () => {
    expect(flagProvider({ FLAGS_URL: "http://flipt:8080", FLAGS_NAMESPACE: "shop" })).toBeDefined();
    expect(await feature("shop.gift-cards", new Fixed(new Set(["shop.gift-cards"])))).toBe(true);
    expect(await feature("shop.other")).toBe(false);
  });
});

describe("the page's security policy", () => {
  it("runs only this origin's scripts and the request's own", async () => {
    const { csp } = await import("@/proxy");
    const policy = csp("abc");
    expect(policy).toContain("script-src 'self' 'nonce-abc' 'strict-dynamic'");
    expect(policy).not.toContain("unsafe-inline");
    expect(policy).toContain("frame-ancestors 'none'");
  });
});

describe("each page", () => {
  it("gets a fresh nonce in its policy, and Next sees it on the request", async () => {
    const { NextRequest } = await import("next/server");
    const { proxy } = await import("@/proxy");
    const a = proxy(new NextRequest("https://shop.example.com/"));
    const b = proxy(new NextRequest("https://shop.example.com/"));
    const policy = a.headers.get("content-security-policy")!;
    expect(policy).toMatch(/'nonce-[A-Za-z0-9+/=]{20,}'/);
    expect(policy).not.toBe(b.headers.get("content-security-policy"));
    expect(a.headers.get("x-middleware-request-content-security-policy")).toBe(policy);
  });
});
