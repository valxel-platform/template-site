# Working on this repo

Built from the Valxel template for a public, server-rendered site (Next.js). README.md explains the
design; this file is what to know before changing it.

## Commands

```bash
npm ci
npm run lint && npm run format:check && npm run typecheck && npm test && npm run build
```

Run all of them before you call a change done.

## Where a change goes

| To change                         | Edit                                            |
| --------------------------------- | ----------------------------------------------- |
| A page, its title and description | `src/app/<route>/page.tsx` (`generateMetadata`) |
| Where content comes from          | `src/catalog.ts`                                |
| What search engines see           | `src/app/sitemap.ts`, `src/app/robots.ts`       |
| Headers, the CSP                  | `next.config.ts`, `src/proxy.ts`                |
| Tracing, error reports            | `src/instrumentation.ts`                        |

## Conventions

- Pages are server components; add `"use client"` only for a piece that must run in the browser.
- Data comes from outside: check its shape before it reaches a page (`valid` in `catalog.ts`), and
  never build a URL from an unchecked parameter.
- Cache what pages fetch (`next: { revalidate }`), never the page itself: it carries a nonce.
- No inline `<script>` without the nonce, and no `'unsafe-inline'` in the CSP.
- The site has no sign-in and holds no personal data; a page that needs either belongs in the app
  (template-web behind the BFF).
- Use `@valxel/ui` components and tokens: no literal colors or sizes.
- New content goes behind its flag: `await feature("<key>")`.
- Count what the feature's goal counts where it happens: `record("<event>")`, names only.

## Don't edit

- `.github/workflows/security.yml`, `.github/workflows/supply-chain-pins.yml` and `.github/scripts/`:
  managed by the platform.
