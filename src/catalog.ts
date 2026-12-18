/**
 * What the site shows: the product's catalog. Pages call `products()` and `product(id)` on the
 * server, and each answer is cached for a minute (Next's data cache), so the API sees a few calls
 * a minute however many people visit.
 *
 * With API_URL set, the catalog comes from the product's public API through its API edge
 * (template-api-edge), signed in as the site's own partner client (client credentials:
 * API_TOKEN_URL, API_CLIENT_ID, API_CLIENT_SECRET from the secret store). Without it, from
 * content/products.json: the example, and a way to run the site with no backend. To take content
 * from a CMS instead, replace these two functions; pages don't change.
 */
import example from "../content/products.json";

export interface Product {
  id: string;
  name: string;
  summary: string;
  price: string;
}

export const ID = /^[a-z0-9][a-z0-9-]{0,63}$/;

type Env = Record<string, string | undefined>;
type Fetch = typeof fetch;

let token: { value: string; until: number } | undefined;

/** Forget the cached token (tests). */
export function resetToken(): void {
  token = undefined;
}

async function accessToken(env: Env, send: Fetch): Promise<string> {
  if (token && Date.now() < token.until) return token.value;
  const res = await send(env.API_TOKEN_URL ?? "", {
    method: "POST",
    headers: {
      authorization: "Basic " + btoa(`${env.API_CLIENT_ID ?? ""}:${env.API_CLIENT_SECRET ?? ""}`),
      "content-type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`catalog sign-in failed (${res.status})`);
  const json = (await res.json()) as { access_token: string; expires_in?: number };
  token = { value: json.access_token, until: Date.now() + Math.max((json.expires_in ?? 60) - 30, 0) * 1000 };
  return token.value;
}

/** Only well-formed products reach a page: the API is outside this site. */
function valid(p: unknown): p is Product {
  const o = p as Record<string, unknown>;
  return (
    typeof o === "object" &&
    o !== null &&
    typeof o.id === "string" &&
    ID.test(o.id) &&
    ["name", "summary", "price"].every((k) => typeof o[k] === "string" && (o[k] as string).length <= 2000)
  );
}

async function get(path: string, env: Env, send: Fetch): Promise<unknown | undefined> {
  const res = await send(`${env.API_URL}${path}`, {
    headers: { authorization: `Bearer ${await accessToken(env, send)}` },
    next: { revalidate: 60 },
  } as RequestInit);
  if (res.status === 404) return undefined;
  if (!res.ok) throw new Error(`catalog answered ${res.status}`);
  return res.json();
}

export async function products(env: Env = process.env, send: Fetch = fetch): Promise<Product[]> {
  if (!env.API_URL) return example;
  const body = (await get("/v1/products", env, send)) as { products?: unknown[] } | undefined;
  return (body?.products ?? []).filter(valid);
}

export async function product(
  id: string,
  env: Env = process.env,
  send: Fetch = fetch,
): Promise<Product | undefined> {
  if (!ID.test(id)) return undefined;
  if (!env.API_URL) return example.find((p) => p.id === id);
  const body = await get(`/v1/products/${encodeURIComponent(id)}`, env, send);
  return valid(body) ? body : undefined;
}
