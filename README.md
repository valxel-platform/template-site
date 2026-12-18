# template-site

The Valxel template for a public site: a storefront, marketing site or docs that search engines
index. Next.js renders every page on the server, so crawlers and visitors get the whole page in
the first response, with little JavaScript. For a signed-in app, use template-web behind the BFF.

|                  |                                                                                                                                               |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Pages            | `src/app/`: home, `/products/[id]`, not found; each with its title, description and canonical link                                            |
| Content          | `src/catalog.ts`: the product's public API through its API edge, as the site's own partner client; without `API_URL`, `content/products.json` |
| Search engines   | `sitemap.xml` lists every product; `robots.txt` allows indexing only where `ENVIRONMENT=production`                                           |
| Security         | A CSP with a fresh nonce per request (`src/proxy.ts`), HSTS and the usual headers (`next.config.ts`); runs as a non-root user                 |
| Observability    | Traces (OpenTelemetry) and error reports (Sentry, with `SENTRY_DSN`) from `src/instrumentation.ts`                                            |
| Business metrics | `record("product_viewed")` in a page (`src/events.ts`): counts only, one `valxel.events` line a minute                                        |
| Flags            | `feature(key)` reads the product's Flipt on the server (`src/flags.ts`); off without `FLAGS_URL`                                              |
| Look             | `@valxel/ui`'s web kit and tokens                                                                                                             |

## How it stays fast

Pages render per request, so each reads the container's settings and carries its own nonce, but
the catalog's answers are cached for a minute. The API sees a few calls a minute however many
people visit, and a page renders in a few milliseconds.

## Settings

|                                                                  |                                                                                     |
| ---------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `SITE_URL`                                                       | The public address: canonical links and the sitemap                                 |
| `ENVIRONMENT`                                                    | `production` lets search engines index the site                                     |
| `API_URL`, `API_TOKEN_URL`, `API_CLIENT_ID`, `API_CLIENT_SECRET` | The product's API edge and the site's partner client (secret from the secret store) |
| `FLAGS_URL`, `FLAGS_ENVIRONMENT`, `FLAGS_NAMESPACE`              | The product's Flipt                                                                 |
| `OTEL_EXPORTER_OTLP_ENDPOINT`                                    | The data plane's collector                                                          |
| `SENTRY_DSN`, `SENTRY_ENVIRONMENT`                               | Error reports                                                                       |

## A CMS

Content from a headless CMS goes in `src/catalog.ts` (or a sibling module) the same way: fetch on
the server, cache with `next: { revalidate }`, check the shape of what comes back. Pages don't change.
