import { ButtonLink } from "@jiab-ui/react";
import type { Metadata } from "next";
import Link from "next/link";
import { Art } from "@/components/art";
import { Doc, Prose } from "@/components/doc";
import { pageAt } from "@/docs/site";

const href = "/examples/party-island";
export const metadata: Metadata = { title: "Party island", description: pageAt(href).page.text };

export default function PartyIslandPage() {
  return (
    <Doc
      href={href}
      art={<Art name="buffalo" eager />}
      sections={[
        {
          id: "open",
          title: "Open it",
          text: "It fills the whole screen. Your friends are simulated on this device, and nothing is sent anywhere.",
          children: (
            <div className="surface-panel flex flex-wrap items-center gap-4 rounded-[1.75rem] px-5 py-7 sm:px-7">
              <ButtonLink size="lg" render={<Link href="/party" />}>Open the island</ButtonLink>
              <ButtonLink size="lg" variant="quiet" render={<Link href="/party?present=1" />}>Open for presenting</ButtonLink>
            </div>
          ),
        },
        {
          id: "controls",
          title: "Controls",
          children: (
            <Prose>
              <ul>
                <li><b>Keyboard:</b> arrow keys walk, Space jumps, Enter meets the nearest friend. D opens the debug menu, H hides it.</li>
                <li><b>Touch:</b> tap the grass or use the stick. Holding counts as tapping.</li>
                <li><b>Screen reader:</b> cards and results are said once. Find lists friends and places.</li>
              </ul>
            </Prose>
          ),
        },
      ]}
    />
  );
}
