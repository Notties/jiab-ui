import { ButtonLink } from "@jiab-ui/react";
import type { Metadata } from "next";
import Link from "next/link";
import { Art } from "@/components/art";
import { Doc } from "@/components/doc";
import { MadeOf } from "@/components/made-of";
import { moments } from "@/party/show";
import { SideBySide } from "@/screens/gift-draw/side-by-side";
import { pageAt } from "@/docs/site";

const href = "/examples/gift-draw";
export const metadata: Metadata = { title: "Gift draw", description: pageAt(href).page.text };

export default function GiftDrawPage() {
  return (
    <Doc
      wide
      href={href}
      art={<Art name="kitty" eager />}
      sections={[
        {
          id: "play",
          title: "Play it",
          text: "The host needs one button. It stays in place and keeps the focus. Every result is read out once.",
          children: (
            <>
              <div className="surface-panel grid justify-items-center gap-4 rounded-[1.75rem] px-4 py-8 text-center xl:hidden">
                <Art name="gift-numbered" eager className="w-40" />
                <p className="max-w-72 text-lead font-semibold text-balance">Play a guest, or switch to the host. It takes about two minutes.</p>
                <ButtonLink size="lg" fullWidth className="max-w-96" render={<Link href="/screens/gift-draw" />}>Play the demo</ButtonLink>
                <h3 className="mt-3 text-label font-bold">Jump to</h3>
                <div className="flex flex-wrap justify-center gap-2.5">
                  {moments.map((m) => <ButtonLink key={m.id} size="sm" variant="quiet" render={<Link href={`/screens/gift-draw?at=${m.id}`} />}>{m.title}</ButtonLink>)}
                </div>
              </div>
              <div className="surface-panel hidden rounded-[1.75rem] px-6 py-7 xl:block"><SideBySide /></div>
            </>
          ),
        },
        { id: "made-of", title: "Made of", children: <MadeOf slugs={["top-bar", "avatar", "ticket", "stage-card", "name-roller", "step-list", "tag", "dialog", "confetti"]} /> },
      ]}
    />
  );
}
