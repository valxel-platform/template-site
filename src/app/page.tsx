import Link from "next/link";
import { Heading, Page } from "@valxel/ui/web";
import { products } from "@/catalog";
import { record } from "@/events";

export default async function Home() {
  const all = await products();
  record("catalog_viewed");
  return (
    <Page title="Example store">
      <p>Things for a day outdoors.</p>
      <Heading>Products</Heading>
      <ul>
        {all.map((p) => (
          <li key={p.id}>
            <Link href={`/products/${p.id}`}>{p.name}</Link>, {p.price}
          </li>
        ))}
      </ul>
    </Page>
  );
}
