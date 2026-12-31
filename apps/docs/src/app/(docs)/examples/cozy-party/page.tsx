import { ButtonLink } from "@jiab-ui/react";
import { PopcornColorIcon } from "@jiab-ui/react/icons";
import type { Metadata } from "next";
import Link from "next/link";
import { Doc, Prose } from "@/components/doc";
import { MadeOf } from "@/components/made-of";
import { pageAt } from "@/docs/site";
import { moments } from "@/screens/cozy-party/night";
import { Phone } from "@/screens/cozy-party/phone";

const href = "/examples/cozy-party";
export const metadata: Metadata = { title: "Cozy Party", description: pageAt(href).page.text };

export default function CozyPartyPage() {
  return (
    <Doc
      wide
      href={href}
      art={<PopcornColorIcon look="sticker" />}
      sections={[
        {
          id: "play",
          title: "Play it",
          text: "Your seven friends are simulated on this device, and nothing is sent anywhere. The draw takes a little over a minute.",
          children: (
            <>
              <div className="surface-panel hidden rounded-[1.75rem] px-6 py-7 md:block"><Phone /></div>
              <div className="surface-panel grid justify-items-center gap-4 rounded-[1.75rem] px-4 py-8 text-center md:hidden">
                <ButtonLink size="lg" fullWidth className="max-w-96" render={<Link href="/screens/cozy-party" />}>Go to the party</ButtonLink>
                <h3 className="mt-3 text-label font-bold">Jump to</h3>
                <div className="flex flex-wrap justify-center gap-2.5">
                  {moments.map((m) => <ButtonLink key={m.id} size="sm" variant="quiet" render={<Link href={`/screens/cozy-party?at=${m.id}`} />}>{m.title}</ButtonLink>)}
                </div>
              </div>
              <ButtonLink variant="quiet" className="hidden w-fit md:inline-flex" render={<Link href="/screens/cozy-party" />}>Open it on the whole screen</ButtonLink>
            </>
          ),
        },
        {
          id: "how",
          title: "How it is built",
          children: (
            <Prose>
              <ul>
                <li><b>Its own colors:</b> the phone wears the theme campfire, whatever theme this page has. That is one attribute on one element.</li>
                <li><b>One ring:</b> whoever the gift came from draws next. So everybody gives once, gets once, and nobody gets their own.</li>
                <li><b>Your turn waits for you.</b> Your friends press by themselves, and you can skip to the end.</li>
                <li><b>Less motion:</b> with that setting the popcorn goes straight to the gift.</li>
              </ul>
            </Prose>
          ),
        },
        { id: "made-of", title: "Made of", children: <MadeOf slugs={["button", "text-input", "date-picker", "time-picker", "slider", "tile-choice", "picture-choice", "invite-card", "speech-bubble", "gift-box", "gift-pair", "wish-card", "reaction-bar", "progress", "search-input", "rating", "confetti"]} /> },
      ]}
    />
  );
}
