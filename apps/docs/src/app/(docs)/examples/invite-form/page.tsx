import type { Metadata } from "next";
import { Art } from "@/components/art";
import { Code } from "@/components/code";
import { Doc } from "@/components/doc";
import { Example } from "@/components/example";
import { MadeOf } from "@/components/made-of";
import { InviteForm } from "@/demos/invite-form";
import { demoCode } from "@/docs/read-demo";
import { pageAt } from "@/docs/site";

const href = "/examples/invite-form";
export const metadata: Metadata = { title: "Invite form", description: pageAt(href).page.text };

export default function InviteFormPage() {
  return (
    <Doc
      href={href}
      art={<Art name="duck" eager />}
      sections={[
        { id: "try", title: "Try it", children: <Example stack className="@container px-3 py-4 sm:px-5 sm:py-5"><InviteForm /></Example> },
        { id: "made-of", title: "Made of", children: <MadeOf slugs={["text-input", "name-list", "slider", "card", "toast"]} /> },
        { id: "code", title: "Code", children: <Code title="invite-form.tsx" code={demoCode("invite-form", "InviteForm")} /> },
      ]}
    />
  );
}
