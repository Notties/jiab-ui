import type { Metadata } from "next";
import { Art } from "@/components/art";
import { Code } from "@/components/code";
import { Doc, Prose } from "@/components/doc";
import { MadeOf } from "@/components/made-of";
import { PageFrame } from "@/components/page-frame";
import { demoCode } from "@/docs/read-demo";
import { pageAt } from "@/docs/site";

const href = "/examples/little-quest";
export const metadata: Metadata = { title: "Little quest", description: pageAt(href).page.text };

export default function LittleQuestPage() {
  return (
    <Doc
      wide
      href={href}
      art={<Art name="otter" eager />}
      sections={[
        { id: "try", title: "Try it", children: <PageFrame src="/screens/little-quest" title="Little quest" /> },
        {
          id: "how",
          title: "Good to know",
          children: (
            <Prose>
              <ul>
                <li><b>Nak says what happened.</b> One place for all news, so nobody has to look for it.</li>
                <li><b>Three chilies end the round.</b> A coconut in the bag gives one heart back.</li>
                <li><b>One object holds the game:</b> hearts, level, bag and quests. The components only show it.</li>
              </ul>
            </Prose>
          ),
        },
        { id: "made-of", title: "Made of", children: <MadeOf slugs={["scene", "health-bar", "level-bar", "dialogue-box", "quest-list", "inventory", "result-card", "leaderboard"]} /> },
        { id: "code", title: "Code", text: "The whole game is one file.", children: <Code title="little-quest.tsx" code={demoCode("little-quest", "LittleQuest")} /> },
      ]}
    />
  );
}
