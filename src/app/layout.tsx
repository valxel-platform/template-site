import "@valxel/ui/web/styles.css";
import type { Metadata } from "next";
import type { ReactNode } from "react";

// Every page renders per request, so it reads this container's settings (SITE_URL, API_URL) and
// carries its own CSP nonce (proxy.ts). The catalog's answers are cached for a minute (catalog.ts),
// so the API still sees a few calls a minute however many people visit.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL ?? "http://localhost:8080"),
  title: { default: "Example store", template: "%s · Example store" },
  description: "Things for a day outdoors.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
