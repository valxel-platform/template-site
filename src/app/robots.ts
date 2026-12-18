import type { MetadataRoute } from "next";

export const dynamic = "force-dynamic";

// Search engines index production only: every other environment says "don't".
export default function robots(env: Record<string, string | undefined> = process.env): MetadataRoute.Robots {
  const base = env.SITE_URL ?? "http://localhost:8080";
  if (env.ENVIRONMENT !== "production") return { rules: { userAgent: "*", disallow: "/" } };
  return { rules: { userAgent: "*", allow: "/" }, sitemap: `${base}/sitemap.xml` };
}
