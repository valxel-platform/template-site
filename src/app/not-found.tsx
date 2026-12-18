import Link from "next/link";
import { Page } from "@valxel/ui/web";

export default function NotFound() {
  return (
    <Page title="Not found">
      <p>
        There&apos;s no page here. <Link href="/">See all products</Link>.
      </p>
    </Page>
  );
}
