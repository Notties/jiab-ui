import type { Metadata } from "next";
import { Art } from "@/components/art";
import { Code } from "@/components/code";
import { Doc, Prose } from "@/components/doc";
import { MadeOf } from "@/components/made-of";
import { PageFrame } from "@/components/page-frame";
import { demoCode } from "@/docs/read-demo";
import { pageAt } from "@/docs/site";

const href = "/examples/dashboard";
export const metadata: Metadata = { title: "Dashboard page", description: pageAt(href).page.text };

export default function DashboardPage() {
  return (
    <Doc
      wide
      href={href}
      art={<Art name="gift" eager />}
      sections={[
        { id: "try", title: "Try it", children: <PageFrame src="/screens/dashboard" title="Dashboard page" /> },
        {
          id: "how",
          title: "Good to know",
          children: (
            <Prose>
              <ul>
                <li><b>The hill is the guest list.</b> Who comes stands on it, and who has not answered is still an egg. Open the menu next to Jaew, press “Said yes”, and see it hatch.</li>
                <li><b>What you have to do comes first.</b> The titles of the charts say what they mean, so nobody has to work it out.</li>
                <li><b>Taking somebody off the list</b> can be undone in the note that comes up.</li>
                <li><b>Tick the last two jobs</b> and see what happens.</li>
              </ul>
            </Prose>
          ),
        },
        { id: "made-of", title: "Made of", children: <MadeOf slugs={["scene", "nav-bar", "countdown", "progress", "checkbox", "table", "menu", "chart", "toast"]} /> },
        { id: "code", title: "Code", text: "One file. Copy it, and put your own pictures and words in.", children: <Code title="dashboard.tsx" code={demoCode("dashboard", "Dashboard")} /> },
      ]}
    />
  );
}
