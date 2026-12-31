import { wrapNames, wraps } from "@jiab-ui/tokens";
import type { Metadata } from "next";
import Link from "next/link";
import { Art } from "@/components/art";
import { C, Code } from "@/components/code";
import { Doc, Prose } from "@/components/doc";
import { colorRoles } from "@/docs/colors";
import { pageAt } from "@/docs/site";

const href = "/docs/colors";
export const metadata: Metadata = { title: "Colors", description: pageAt(href).page.text };

export default function ColorsPage() {
  return (
    <Doc
      href={href}
      art={<Art name="buffalo" eager />}
      intro={<Prose><p>A role says what a color is for. The theme decides which color that is, so these swatches change with the theme you pick at the top. Each role is a Tailwind color, such as <C>bg-panel</C> or <C>text-ink</C>, and a CSS variable, such as <C>--jiab-panel</C>.</p></Prose>}
      sections={[
        ...colorRoles.map((group) => ({
          id: group.id,
          title: group.title,
          text: group.text,
          children: (
            <ul className="grid gap-3.5 sm:grid-cols-2">
              {group.roles.map((role) => (
                <li key={role.name} className="grid grid-cols-[4.5rem_minmax(0,1fr)] items-center gap-3.5 rounded-[1.375rem] border-3 border-panel-soft p-1.5 pr-3.5">
                  <span aria-hidden="true" className="h-16 rounded-2xl shadow-[inset_0_0_0_2px_color-mix(in_oklab,var(--jiab-ink),transparent_82%)] forced-color-adjust-none" style={{ background: `var(--jiab-${role.name})` }} />
                  <span className="min-w-0"><b className="block font-mono text-body">{role.name}</b><span className="block text-body leading-snug text-ink-soft">{role.text}</span></span>
                </li>
              ))}
            </ul>
          ),
        })),
        {
          id: "papers",
          title: "Gift papers",
          text: "Eight papers for gifts and other things people color themselves. They stay the same in every theme.",
          children: (
            <>
              <ul className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
                {wrapNames.map((name) => (
                  <li key={name} className="rounded-[1.375rem] border-3 border-panel-soft p-1.5 pb-2.5 text-center">
                    <span aria-hidden="true" className="mb-2 flex h-16 overflow-hidden rounded-2xl forced-color-adjust-none *:flex-1">
                      <span style={{ background: wraps[name].light }} /><span className="grow-2" style={{ background: wraps[name].face }} /><span style={{ background: wraps[name].shade }} />
                    </span>
                    <b className="font-mono text-body">{name}</b>
                  </li>
                ))}
              </ul>
              <Prose><p>Use the middle one as <C>bg-wrap-rose</C>. All three are in <C>wraps</C> from <C>@jiab-ui/tokens</C>, and a <Link href="/components/gift-box">Gift Box</Link> takes the name.</p></Prose>
            </>
          ),
        },
        {
          id: "use",
          title: "Use them",
          children: (
            <>
              <Code code={`<div className="surface-panel raised rounded-3xl p-5">
  <h2 className="text-title font-bold">Tonight</h2>
  <p className="text-ink-soft">Six friends are in.</p>
</div>`} />
              <Prose><p>A <Link href="/docs/surfaces">surface</Link> sets the background, the text and the focus ring together, so prefer it over a background alone.</p></Prose>
            </>
          ),
        },
      ]}
    />
  );
}
