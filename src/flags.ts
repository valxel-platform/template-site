/**
 * Feature flags, read on the server through OpenFeature from the product's Flipt (OFREP). The
 * Valxel SDLC tool gives each feature a flag when its design is approved; put the feature's new
 * content behind it:
 *
 *   if (await feature("shop.shop-feat-4.gift-cards")) { ... }
 *
 * Pages are cached for everyone, so a flag is on or off for the whole site (no per-visitor
 * rollout here; that needs the SPA template or an uncached page). With no FLAGS_URL, or if Flipt
 * can't be reached, every flag is off.
 *   FLAGS_URL          the product's Flipt, e.g. http://flipt.shop.svc:8080
 *   FLAGS_ENVIRONMENT  Flipt environment, e.g. production
 *   FLAGS_NAMESPACE    the product's Flipt namespace, e.g. shop
 */
import { OFREPProvider } from "@openfeature/ofrep-provider";
import { OpenFeature, type Client, type Provider } from "@openfeature/server-sdk";

let client: Client | undefined;

export function flagProvider(env: Record<string, string | undefined> = process.env): Provider | undefined {
  if (!env.FLAGS_URL) return undefined;
  return new OFREPProvider({
    baseUrl: env.FLAGS_URL,
    headers: [
      ["x-flipt-environment", env.FLAGS_ENVIRONMENT ?? ""],
      ["x-flipt-namespace", env.FLAGS_NAMESPACE ?? ""],
    ],
    timeoutMs: 2000,
  });
}

/** Is the feature on? Off when there's no flag server, or it doesn't answer. */
export async function feature(
  key: string,
  provider: Provider | undefined = flagProvider(),
): Promise<boolean> {
  if (!client) {
    if (provider) await OpenFeature.setProviderAndWait(provider).catch(() => undefined);
    client = OpenFeature.getClient();
  }
  return client.getBooleanValue(key, false, { targetingKey: "site" });
}

/** Forget the client (tests). */
export function resetFlags(): void {
  client = undefined;
}
