import type { Metadata } from "next";
import { Art } from "@/components/art";
import { Code } from "@/components/code";
import { Doc, Prose } from "@/components/doc";
import { MadeOf } from "@/components/made-of";
import { PageFrame } from "@/components/page-frame";
import { demoCode } from "@/docs/read-demo";
import { pageAt } from "@/docs/site";

const href = "/examples/prices";
export const metadata: Metadata = { title: "Prices page", description: pageAt(href).page.text };

export default function PricesPage() {
  return (
    <Doc
      wide
      href={href}
      art={<Art name="chick" eager />}
      sections={[
        { id: "try", title: "Try it", children: <PageFrame src="/screens/prices" title="Prices page" /> },
        {
          id: "how",
          title: "Good to know",
          children: (
            <Prose>
              <ul>
                <li><b>Start with the question people have.</b> They know how many friends are coming, not which plan they need.</li>
                <li><b>Prices stay easy to compare.</b> By the year or by the month, the big number is always for one month.</li>
                <li><b>On a phone</b> the answer and its button are right under the slider, before the cards.</li>
              </ul>
            </Prose>
          ),
        },
        { id: "made-of", title: "Made of", children: <MadeOf slugs={["scene", "nav-bar", "slider", "switch", "card", "tag", "table", "accordion", "footer"]} /> },
        { id: "code", title: "Code", text: "One file. Copy it, and put your own pictures and words in.", children: <Code title="prices.tsx" code={demoCode("prices", "Prices")} /> },
      ]}
    />
  );
}
