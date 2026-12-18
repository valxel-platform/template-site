import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Page } from "@valxel/ui/web";
import { product } from "@/catalog";
import { record } from "@/events";

type Params = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const p = await product((await params).id);
  return p ? { title: p.name, description: p.summary, alternates: { canonical: `/products/${p.id}` } } : {};
}

export default async function ProductPage({ params }: Params) {
  const p = await product((await params).id);
  if (!p) notFound();
  record("product_viewed");
  return (
    <Page title={p.name}>
      <p>{p.summary}</p>
      <p>{p.price}</p>
      <p>
        <Link href="/">All products</Link>
      </p>
    </Page>
  );
}
