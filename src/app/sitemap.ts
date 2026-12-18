import type { MetadataRoute } from "next";
import { products } from "@/catalog";

export const dynamic = "force-dynamic";

export default async function sitemap(
  base: string = process.env.SITE_URL ?? "http://localhost:8080",
): Promise<MetadataRoute.Sitemap> {
  const all = await products();
  return [{ url: `${base}/` }, ...all.map((p) => ({ url: `${base}/products/${p.id}` }))];
}
