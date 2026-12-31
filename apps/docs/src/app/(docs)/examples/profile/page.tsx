import type { Metadata } from "next";
import { Art } from "@/components/art";
import { Code } from "@/components/code";
import { Doc, Prose } from "@/components/doc";
import { MadeOf } from "@/components/made-of";
import { PageFrame } from "@/components/page-frame";
import { demoCode } from "@/docs/read-demo";
import { pageAt } from "@/docs/site";

const href = "/examples/profile";
export const metadata: Metadata = { title: "Profile page", description: pageAt(href).page.text };

export default function ProfilePage() {
  return (
    <Doc
      wide
      href={href}
      art={<Art name="elephant" eager />}
      sections={[
        { id: "try", title: "Try it", children: <PageFrame src="/screens/profile" title="Profile page" /> },
        {
          id: "how",
          title: "Good to know",
          children: (
            <Prose>
              <ul>
                <li><b>Press Edit</b> and pick another friend: it stands on the card, and the flags take its color.</li>
                <li><b>The next party comes first.</b> The ones that are over wait in the tabs below.</li>
                <li><b>Stickers you do not have yet</b> say how to get them.</li>
              </ul>
            </Prose>
          ),
        },
        { id: "made-of", title: "Made of", children: <MadeOf slugs={["scene", "speech-bubble", "avatar", "drawer", "picture-choice", "tabs", "list", "wish-card", "stamp-card", "carousel"]} /> },
        { id: "code", title: "Code", text: "One file. Copy it, and put your own pictures and words in.", children: <Code title="profile.tsx" code={demoCode("profile", "Profile")} /> },
      ]}
    />
  );
}
