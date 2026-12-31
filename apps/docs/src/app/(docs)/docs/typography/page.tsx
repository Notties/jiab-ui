import { Tag } from "@jiab-ui/react";
import type { Metadata } from "next";
import { Art } from "@/components/art";
import { C, Code } from "@/components/code";
import { Doc, Prose } from "@/components/doc";
import { Example } from "@/components/example";
import { pageAt } from "@/docs/site";

const href = "/docs/typography";
export const metadata: Metadata = { title: "Typography", description: pageAt(href).page.text };

const sizes = [
  { name: "text-title", px: 23, className: "text-title font-bold", use: "Titles of dialogs, drawers and panels" },
  { name: "text-label", px: 19, className: "text-label font-bold", use: "Buttons, names of cards and rows" },
  { name: "text-lead", px: 18, className: "text-lead", use: "Text people should not miss, and choices" },
  { name: "text-body", px: 17, className: "text-body", use: "Everything else" },
  { name: "text-note", px: 16, className: "text-note", use: "Hints and small notes. Nothing is smaller" },
];

export default function TypographyPage() {
  return (
    <Doc
      href={href}
      art={<Art name="buffalo" eager />}
      sections={[
        {
          id: "typefaces",
          title: "Typefaces",
          text: "Fredoka for Latin letters and Itim for Thai. Itim comes in one weight and with small letters, so the library brings its own copy: as large as Fredoka, and with a bold.",
          children: (
            <Example stack>
              <p className="text-5xl font-bold">Aa Bb 123</p>
              <p lang="th" className="text-5xl leading-[1.4] font-bold">สวัสดีปีใหม่</p>
              <p className="text-title font-semibold">Tokto จับได้ของขวัญของ น้ำฝน</p>
            </Example>
          ),
        },
        {
          id: "sizes",
          title: "Sizes",
          text: "In rem, so they follow the text size people set in their browser.",
          children: (
            <ul className="divide-y-3 divide-panel-soft rounded-[1.375rem] border-3 border-panel-soft px-5">
              {sizes.map((s) => (
                <li key={s.name} className="grid gap-x-5 gap-y-1 py-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-baseline">
                  <span className={s.className}>{s.use}</span>
                  <span className="text-note text-ink-soft"><code className="font-mono">{s.name}</code>, {s.px} px</span>
                </li>
              ))}
            </ul>
          ),
        },
        {
          id: "weight",
          title: "Weight",
          children: (
            <Prose>
              <ul>
                <li><b>Bold</b> for names, titles and buttons.</li>
                <li><span className="font-semibold">Semibold</span> for links, choices and short notes.</li>
                <li>Medium for running text. The <C>jiab</C> class sets it.</li>
              </ul>
            </Prose>
          ),
        },
        {
          id: "thai",
          title: "Thai",
          text: "Thai stacks vowels and tone marks above and below its letters. Set lang to th on the page, or on one part of it, and the lines get the room they need.",
          children: (
            <>
              <Example stack>
                <p lang="th" className="max-w-80 text-title font-bold">จับของขวัญปีใหม่ที่บ้านคุณย่า กี่ปีก็ยังสนุกเหมือนเดิม</p>
                <p lang="th" className="max-w-80 text-body">เขียนชื่อเพื่อนให้ครบทุกคน แล้วกดปุ่มเพื่อเริ่มจับของขวัญ ใครได้ของใครจะรู้กันแค่สองคน</p>
              </Example>
              <p>Components with names and short labels see Thai words by themselves. If a line of your own cuts what is too long, as <C>truncate</C> does, add <C>leading-relaxed</C>. Then the highest marks stay whole.</p>
              <Example code={`<Tag>น้ำผึ้ง</Tag>
<p lang="th" className="w-40 truncate leading-relaxed">น้ำผึ้งป่าจากบ้านปู่</p>`}>
                <Tag>น้ำผึ้ง</Tag>
                <p lang="th" className="w-40 truncate leading-relaxed">น้ำผึ้งป่าจากบ้านปู่</p>
              </Example>
            </>
          ),
        },
        {
          id: "own",
          title: "Another typeface",
          text: "Set one variable, and every component follows.",
          children: <Code title="globals.css" code={`:root {
  --jiab-font: "Nunito", "Itim", sans-serif;
}`} />,
        },
      ]}
    />
  );
}
