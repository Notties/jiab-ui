import type { Metadata } from "next";
import Link from "next/link";
import { Art } from "@/components/art";
import { C } from "@/components/code";
import { Doc, Prose } from "@/components/doc";
import { pageAt } from "@/docs/site";

const href = "/docs/accessibility";
export const metadata: Metadata = { title: "Accessibility", description: pageAt(href).page.text };

export default function AccessibilityPage() {
  return (
    <Doc
      href={href}
      art={<Art name="duck" eager />}
      intro={<Prose><p>Every component page has a short list of what the keyboard does, what a screen reader says, and how it works by touch. These are the rules behind them.</p></Prose>}
      sections={[
        {
          id: "keyboard",
          title: "Keyboard",
          children: (
            <Prose>
              <ul>
                <li>Everything you can press can be reached with Tab. A group such as tabs or radio buttons is one stop, and arrows move inside it.</li>
                <li>Esc closes what opened last, and focus goes back to the button that opened it.</li>
                <li>Focus is a thick ring in a color that shows on its background. Each surface sets <C>--ring</C> for what is inside it.</li>
              </ul>
            </Prose>
          ),
        },
        {
          id: "reader",
          title: "Screen reader",
          children: (
            <Prose>
              <ul>
                <li>An Icon Button cannot be made without a <C>label</C>.</li>
                <li>Errors belong to their field and are read the moment they show.</li>
                <li>Pictures are decoration and stay silent. The words next to them do the work.</li>
                <li>Every built-in word can be translated with a prop such as <C>closeLabel</C> or <C>labels</C>.</li>
              </ul>
            </Prose>
          ),
        },
        {
          id: "contrast",
          title: "Color and contrast",
          children: (
            <Prose>
              <ul>
                <li>Normal text reaches 4.5 to 1. White on the orange of Tangerine is 3.34 to 1, which passes WCAG AA only for large text, so buttons use bold text of 19 px or more.</li>
                <li>With <C>data-contrast=&quot;more&quot;</C>, or when the device asks for it, text reaches 7 to 1.</li>
                <li>In Windows high contrast, edges and chosen items get real borders in the system colors.</li>
              </ul>
              <p>More about this in <Link href="/docs/theming#contrast">Theming</Link>.</p>
            </Prose>
          ),
        },
        {
          id: "touch",
          title: "Touch",
          children: (
            <Prose>
              <ul>
                <li>Targets are 44 px or more. Main buttons are 56 to 68 px tall.</li>
                <li>Text in fields is 19 px, so phones do not zoom in when you tap them.</li>
                <li>Nothing needs hover. A Tooltip only holds words that are also somewhere else.</li>
              </ul>
            </Prose>
          ),
        },
        {
          id: "you",
          title: "What is left to you",
          children: (
            <Prose>
              <ul>
                <li>Heading levels. Card, Empty State and Accordion take <C>as</C>, so they fit the page around them.</li>
                <li>The words. Say what is wrong and how to fix it.</li>
                <li>Colors you add yourself. The tests only know the themes.</li>
              </ul>
            </Prose>
          ),
        },
      ]}
    />
  );
}
