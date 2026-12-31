import type { Metadata } from "next";
import Link from "next/link";
import { Art } from "@/components/art";
import { C, Code } from "@/components/code";
import { Doc, Prose } from "@/components/doc";
import { Example } from "@/components/example";
import { ThemeCards } from "@/components/theme-cards";
import { pageAt } from "@/docs/site";

const href = "/docs/theming";
export const metadata: Metadata = { title: "Theming", description: pageAt(href).page.text };

export default function ThemingPage() {
  return (
    <Doc
      href={href}
      art={<Art name="duck" eager />}
      sections={[
        {
          id: "themes",
          title: "Themes",
          text: "Rice paper is the default. Press one to try it on this whole site.",
          children: <Example code={`<html data-theme="blueberry">`} stack><ThemeCards /></Example>,
        },
        {
          id: "night",
          title: "Night",
          text: "Every theme also has a night: the same colors with the lights turned down. Try the moon at the top of this page.",
          children: (
            <>
              <Code code={`<html data-theme="matcha" data-mode="night">
<html data-theme="matcha" data-mode="auto">`} />
              <Prose>
                <ul>
                  <li><C>night</C> is always dark. <C>auto</C> follows the device. Without the attribute it is always day.</li>
                  <li>Put it on the same element as <C>data-theme</C>, or around it.</li>
                  <li>Colors change by themselves. For anything else there is a variant: <C>night:opacity-60</C>.</li>
                  <li>What is raised is lighter than what it stands on, by day and by night. So your own boxes keep working when you use the roles.</li>
                </ul>
              </Prose>
            </>
          ),
        },
        {
          id: "part",
          title: "On a part of the page",
          text: "The attribute works on any element, so one box can have another theme than the page.",
          children: <Code code={`<section data-theme="matcha" className="jiab surface-panel">
  <Button>Green here</Button>
</section>`} />,
        },
        {
          id: "contrast",
          title: "Contrast and motion",
          text: "Without these, the page follows the settings of the device.",
          children: (
            <>
              <Code code={`<html data-contrast="more">
<html data-motion="reduced">`} />
              <Prose>
                <p><C>data-contrast=&quot;more&quot;</C> deepens the colors until text reaches 7 to 1, and draws dark lines around things. <C>data-motion=&quot;reduced&quot;</C> takes the movement out.</p>
              </Prose>
            </>
          ),
        },
        {
          id: "own",
          title: "Make your own",
          text: "A theme is a few choices. All other colors are worked out from them.",
          children: (
            <>
              <Code title="packages/tokens/src/themes.ts" code={`mint: {
  hue: 165,          // buttons, focus and everything in the main color
  inkHue: 200,       // text and name tags
  panelHue: 110,     // the cream of the panels
  sky: ["#bdeedd", "#dcf5e6", "#fff6df"],
  hills: ["#a9e4c3", "#91d4b0", "#8dcfab", "#88caa6"],
},`} />
              <Code title="Terminal" code={`bun run tokens
bun run test`} />
              <Prose>
                <ul>
                  <li>Add <C>main</C> for an exact brand color. White text sits on it, so it needs at least 3 to 1 against white.</li>
                  <li>Add <C>exact</C> to choose any other single color yourself.</li>
                  <li>The test checks the contrast of every theme, in both versions.</li>
                </ul>
                <p>See <Link href="/docs/colors">Colors</Link> for what each role is for.</p>
              </Prose>
            </>
          ),
        },
      ]}
    />
  );
}
