import type { Metadata } from "next";
import Link from "next/link";
import { Doc } from "@/components/doc";
import { GroupArt } from "@/components/group-art";
import { opened } from "@/components/opened";
import { Preview } from "@/components/preview";
import { componentDocs } from "@/docs/components";
import { componentCount, componentGroups } from "@/docs/site";

export const metadata: Metadata = { title: "Components", description: `All ${componentCount} components of Jiab UI.` };

export default function ComponentsPage() {
  return (
    <Doc
      href="/components"
      art={<GroupArt id="basics" />}
      sections={componentGroups.map((group) => ({
        id: group.id,
        title: group.title,
        text: `${group.pages.length} components`,
        children: (
          <ul className="grid gap-5 sm:grid-cols-2 2xl:grid-cols-3">
            {group.pages.map((page) => {
              const slug = page.href.split("/").at(-1)!;
              const first = componentDocs[slug]!.examples[0]!;
              const Opened = opened[slug];
              return (
                <li key={page.href} id={slug} className="group relative flex scroll-mt-24 flex-col">
                  {/* its size is known, so the browser can leave it undrawn until it comes near */}
                  <div inert aria-hidden="true" className="h-44 flex-none overflow-hidden [content-visibility:auto] rounded-t-[1.375rem] border-3 border-b-0 border-panel-soft bg-panel">
                    {Opened ? (
                      <div className="h-[142.9%] w-[142.9%] origin-top-left scale-70"><Opened /></div>
                    ) : (
                      <div className={first.stack ? "grid h-[166.7%] w-[166.7%] origin-top-left scale-60 grid-cols-1 content-center-safe gap-5 px-8 py-8 *:mx-auto" : "grid h-[142.9%] w-[142.9%] origin-top-left scale-70 content-center-safe p-5"}>
                        {first.stack ? <Preview slug={slug} name={first.name} /> : <div className="flex flex-wrap items-center justify-center gap-4"><Preview slug={slug} name={first.name} /></div>}
                      </div>
                    )}
                  </div>
                  <div className="flex-1 rounded-b-[1.375rem] border-3 border-panel-soft bg-paper px-4.5 pt-3 pb-4 group-hover:bg-panel moving:gentle">
                    <h3 className="text-label font-bold">
                      <Link href={page.href} className="after:absolute after:inset-0 after:rounded-[1.375rem] focus-visible:outline-none focus-visible:after:focus-ring">{page.title}</Link>
                    </h3>
                    <p className="mt-1 text-body leading-snug text-ink-soft">{page.text}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        ),
      }))}
    />
  );
}
