import { KeyboardIcon, ListenIcon, TouchIcon } from "@jiab-ui/react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Fragment } from "react";
import { C, Code } from "@/components/code";
import { Demo } from "@/components/demo";
import { Doc, Prose, type DocSection } from "@/components/doc";
import { Example } from "@/components/example";
import { GroupArt } from "@/components/group-art";
import { PropsTable } from "@/components/props-table";
import { componentDocs } from "@/docs/components";
import props from "@/docs/props.json";
import { demoCode } from "@/docs/read-demo";
import { componentGroups, pageAt } from "@/docs/site";
import { importLine } from "@/docs/snippet";
import { Playground } from "@/play/playground";
import { plays } from "@/play/plays";
import type { PropRow } from "../../../../../scripts/props";

const tables = props as Record<string, PropRow[]>;

// Every page is built ahead, so a link waits a moment for the finished page instead of flashing a placeholder. It also keeps the 404 for unknown names
export const instant = false;

export const generateStaticParams = () => Object.keys(componentDocs).map((slug) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/components/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  if (!Object.hasOwn(componentDocs, slug)) return {};
  const { page } = pageAt(`/components/${slug}`);
  return { title: page.title, description: page.text };
}

export default async function ComponentPage({ params }: PageProps<"/components/[slug]">) {
  const { slug } = await params;
  const doc = Object.hasOwn(componentDocs, slug) ? componentDocs[slug] : undefined;
  if (!doc) notFound();
  const group = componentGroups.find((g) => g.pages.some((p) => p.href.endsWith(`/${slug}`)))!;
  const notes = [
    { name: "Keyboard", text: doc.keyboard, Icon: KeyboardIcon },
    { name: "Screen reader", text: doc.reader, Icon: ListenIcon },
    { name: "Touch", text: doc.touch, Icon: TouchIcon },
  ].filter((n) => n.text);
  const withProps = doc.parts.filter((name) => tables[name]?.length);
  const without = doc.parts.filter((name) => !tables[name]?.length);

  const sections: DocSection[] = [
    ...(Object.hasOwn(plays, slug) ? [{ id: "try", title: "Try it", text: "Change something and see it here. The code follows.", children: <Playground slug={slug} /> }] : []),
    ...doc.examples.map(({ name, title, text, stack, wide }) => ({
      id: name.replace(/(?<=[a-z])(?=[A-Z])/g, "-").toLowerCase(),
      title,
      text,
      children: <Example stack={stack} className={wide ? "sm:px-3" : undefined} code={demoCode(slug, name)}><Demo slug={slug} name={name} /></Example>,
    })),
    ...(doc.tips ? [{ id: "tips", title: "Good to know", children: <Prose><ul>{doc.tips.map((tip) => <li key={tip}>{tip}</li>)}</ul></Prose> }] : []),
    ...(notes.length
      ? [{
          id: "accessibility",
          title: "Accessibility",
          children: (
            <dl className="grid gap-x-4 gap-y-3 rounded-[1.375rem] bg-panel px-5 py-5 text-lead sm:grid-cols-[auto_minmax(0,1fr)]">
              {notes.map(({ name, text, Icon }) => (
                <Fragment key={name}>
                  <dt className="flex items-center gap-2.5 font-bold sm:items-start"><Icon className="size-6 flex-none" />{name}</dt>
                  <dd className="mb-2 sm:mb-0">{text}</dd>
                </Fragment>
              ))}
            </dl>
          ),
        }]
      : []),
    {
      id: "props",
      title: doc.parts.length ? "Props" : "Options",
      children: (
        <>
          {withProps.map((name) => <PartProps key={name} name={name} heading={doc.parts.length > 1 || Boolean(doc.types)} />)}
          {doc.types?.map((name) => <PartProps key={name} name={name} kind="field" heading />)}
          <Prose>
            <p>
              {without.length > 0 && <>{without.map((name, i) => <Fragment key={name}>{i > 0 && " and "}<C>{name}</C></Fragment>)} {without.length > 1 ? "have" : "has"} no props of {without.length > 1 ? "their" : "its"} own. </>}
              {doc.parts.length > 0 && <>Add <C>className</C> to change the look with Tailwind classes. </>}
              The source is in <C>{`packages/ui/src/components/${doc.file ?? slug}.tsx`}</C>
            </p>
          </Prose>
        </>
      ),
    },
  ];

  return <Doc href={`/components/${slug}`} art={<GroupArt id={group.id} />} intro={<Code code={importLine([...doc.parts, ...(doc.hooks ?? [])], "@jiab-ui/react")} />} sections={sections} />;
}

function PartProps({ name, kind, heading }: { name: string; kind?: "field"; heading: boolean }) {
  return (
    <div className="grid grid-cols-1 gap-3">
      {heading && <h3 id={name.toLowerCase()} className="mt-2 scroll-mt-24 text-title font-bold">{name}</h3>}
      <PropsTable name={name} rows={tables[name]!} kind={kind} />
    </div>
  );
}
