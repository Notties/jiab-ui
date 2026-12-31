import type { Metadata } from "next";
import { Art } from "@/components/art";
import { Code } from "@/components/code";
import { Doc } from "@/components/doc";
import { Example } from "@/components/example";
import { MadeOf } from "@/components/made-of";
import { FruitShop } from "@/demos/fruit-shop";
import { demoCode } from "@/docs/read-demo";
import { pageAt } from "@/docs/site";

const href = "/examples/fruit-shop";
export const metadata: Metadata = { title: "Fruit shop", description: pageAt(href).page.text };

export default function FruitShopPage() {
  return (
    <Doc
      href={href}
      art={<Art name="elephant" eager />}
      sections={[
        { id: "try", title: "Try it", children: <Example stack className="@container px-3 py-4 sm:px-5 sm:py-5"><FruitShop /></Example> },
        { id: "made-of", title: "Made of", children: <MadeOf slugs={["nav-bar", "banner", "breadcrumbs", "card", "pagination", "footer"]} /> },
        { id: "code", title: "Code", children: <Code title="fruit-shop.tsx" code={demoCode("fruit-shop", "FruitShop")} /> },
      ]}
    />
  );
}
