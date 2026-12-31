import type { Metadata } from "next";
import Link from "next/link";
import { Art } from "@/components/art";
import { C } from "@/components/code";
import { Doc, Prose } from "@/components/doc";
import { componentCount, componentGroups, pageAt } from "@/docs/site";

export const metadata: Metadata = { title: "Introduction", description: pageAt("/docs").page.text };

export default function IntroductionPage() {
  return (
    <Doc
      href="/docs"
      art={<Art name="duck" eager />}
      sections={[
        {
          id: "what",
          title: "What it is",
          children: (
            <Prose>
              <p>Jiab (เจี๊ยบ) is the sound a chick makes in Thai. Jiab UI is a set of {componentCount} React components with a warm, round, game-like look: a white edge, a solid lip below, and a button that sinks when you press it. It works for small games and parties, and just as well for a shop or a blog.</p>
              <p>It is built on Base UI for behavior and Tailwind CSS 4 for style. Every color comes from a theme, so one attribute changes the whole page.</p>
            </Prose>
          ),
        },
        {
          id: "inside",
          title: "What is inside",
          children: (
            <Prose>
              <ul>
                {componentGroups.map((g) => <li key={g.id}><Link href={`/components#${g.id}`}>{g.title}</Link>: {g.pages.map((p) => p.title).join(", ")}.</li>)}
                <li><Link href="/icons">Color icons</Link> and <Link href="/icons/line">line icons</Link> in the same style.</li>
                <li><Link href="/docs/theming">Nine themes</Link>, each with a version with more contrast.</li>
              </ul>
            </Prose>
          ),
        },
        {
          id: "pages",
          title: "How the pages work",
          children: (
            <Prose>
              <p>Every component has its own page: live examples with the code under them, good to know, accessibility, and its props. The code is cut out of the example you see, so it always matches.</p>
              <p>Pictures in the examples, such as <C>/art/mango.svg</C>, are stickers drawn for this site, with the same outline as the color icons. The library itself has no pictures, only icons, so use your own.</p>
              <p>Press <kbd className="rounded-lg border-2 border-outline bg-paper px-2 font-mono text-[0.9em]">/</kbd> on any page to find another one: type a few letters, choose with the arrow keys, and press Enter. The round button on top changes the theme.</p>
            </Prose>
          ),
        },
        {
          id: "rules",
          title: "Rules it follows",
          children: (
            <Prose>
              <ol>
                <li><b>One main button per screen.</b> Everything else stays quiet.</li>
                <li><b>Color is never the only sign.</b> There is always a word, a shape or an icon too.</li>
                <li><b>Big enough for a thumb.</b> Targets are 44 px or more.</li>
                <li><b>Say what happens.</b> “Feed it”, never “OK”.</li>
              </ol>
            </Prose>
          ),
        },
      ]}
    />
  );
}
