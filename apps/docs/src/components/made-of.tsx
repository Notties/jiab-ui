import Link from "next/link";
import { pageAt } from "@/docs/site";

/** Links to the components an example uses. */
export function MadeOf({ slugs }: { slugs: readonly string[] }) {
  return (
    <ul className="flex flex-wrap gap-2.5">
      {slugs.map((slug) => {
        const { page } = pageAt(`/components/${slug}`);
        return <li key={slug}><Link href={page.href} className="surface-panel flex min-h-12 items-center rounded-full px-5 font-bold hover:bg-panel-soft focus-visible:focus-ring moving:gentle">{page.title}</Link></li>;
      })}
    </ul>
  );
}
