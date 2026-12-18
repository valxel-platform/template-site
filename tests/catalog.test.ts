import { afterEach, describe, expect, it } from "vitest";
import { product, products, resetToken } from "@/catalog";

const api = {
  API_URL: "https://api.example.com",
  API_TOKEN_URL: "https://id.example.com/token",
  API_CLIENT_ID: "site",
  API_CLIENT_SECRET: "s3cret",
};

function fake(answer: (url: string) => Response, tokenStatus = 200) {
  const calls: { url: string; init?: RequestInit }[] = [];
  const send = (async (url: string, init?: RequestInit) => {
    calls.push({ url, init });
    if (url.endsWith("/token"))
      return new Response(JSON.stringify({ access_token: "t-1" }), { status: tokenStatus });
    return answer(url);
  }) as typeof fetch;
  return { send, calls };
}

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });
const good = { id: "trail-bottle", name: "Trail bottle", summary: "Cold water.", price: "$32.00" };

afterEach(() => resetToken());

describe("the catalog", () => {
  it("shows the example without an API", async () => {
    expect((await products({})).map((p) => p.id)).toEqual(["field-notebook", "trail-bottle"]);
    expect((await product("trail-bottle", {}))?.name).toBe("Trail bottle");
    expect(await product("nothing", {})).toBeUndefined();
  });

  it("reads the API as the site's partner client, signing in once", async () => {
    const f = fake(() => json({ products: [good] }));
    expect(await products(api, f.send)).toEqual([good]);
    await products(api, f.send);
    expect(f.calls.filter((c) => c.url.endsWith("/token"))).toHaveLength(1);
    const token = f.calls[0]!;
    expect((token.init?.headers as Record<string, string>).authorization).toBe(
      "Basic " + btoa("site:s3cret"),
    );
    expect(f.calls[1]!.url).toBe("https://api.example.com/v1/products");
    expect((f.calls[1]!.init?.headers as Record<string, string>).authorization).toBe("Bearer t-1");
  });

  it("drops what isn't a product, and never asks for a malformed id", async () => {
    const bad = [{ ...good, id: "../admin" }, { ...good, price: 3 }, null, "x"];
    const f = fake(() => json({ products: [good, ...bad] }));
    expect(await products(api, f.send)).toEqual([good]);
    expect(await product("../admin", api, f.send)).toBeUndefined();
    expect(await product("UPPER", api, f.send)).toBeUndefined();
    expect(f.calls.some((c) => c.url.includes("admin") || c.url.includes("UPPER"))).toBe(false);
  });

  it("finds one product, or none", async () => {
    const f = fake((url) => (url.endsWith("/trail-bottle") ? json(good) : json({}, 404)));
    expect(await product("trail-bottle", api, f.send)).toEqual(good);
    expect(await product("gone", api, f.send)).toBeUndefined();
    const garbled = fake(() => json({ id: "trail-bottle" }));
    resetToken();
    expect(await product("trail-bottle", api, garbled.send)).toBeUndefined();
    const empty = fake(() => json({}));
    expect(await products(api, empty.send)).toEqual([]);
  });

  it("fails loudly when it can't sign in or the API fails, so the cached page stays up", async () => {
    await expect(products(api, fake(() => json({}), 401).send)).rejects.toThrow("sign-in failed (401)");
    await expect(products(api, fake(() => json({}, 500)).send)).rejects.toThrow("answered 500");
  });

  it("keeps the secret out of its errors", async () => {
    await expect(products(api, fake(() => json({}), 401).send)).rejects.not.toThrow(/s3cret/);
  });
});
