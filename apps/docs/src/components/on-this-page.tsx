"use client";
import { cn } from "@jiab-ui/react";
import { useEffect, useState } from "react";
import { useMarker } from "@jiab-ui/react/use-marker";

export interface Spot {
  id: string;
  title: string;
}

/** The headings of this page. The one you are reading is marked. */
export function OnThisPage({ spots }: { spots: readonly Spot[] }) {
  const [now, setNow] = useState(spots[0]?.id);
  const list = useMarker<HTMLUListElement>(now);
  useEffect(() => {
    const read = () => {
      // Next.js keeps the last pages in the document, hidden, and their headings can have the same ids
      const top = (id: string) => list.current?.closest("[data-doc]")?.querySelector(`[id="${id}"]`)?.getBoundingClientRect().top ?? Infinity;
      const passed = spots.filter((s) => top(s.id) < 180);
      const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
      setNow((atEnd ? spots.at(-1) : (passed.at(-1) ?? spots[0]))?.id);
    };
    read();
    addEventListener("scroll", read, { passive: true });
    return () => removeEventListener("scroll", read);
  }, [spots, list]);
  return (
    <nav aria-label="On this page">
      <p className="mb-1.5 px-3 text-note font-bold text-ink-soft">On this page</p>
      <ul ref={list} className="group/list relative grid gap-0.5 border-l-3 border-panel-soft">
        {/* one mark that slides along the line while you read */}
        <li aria-hidden="true" className="glider right-auto -left-0.75 w-0.75 rounded-full bg-main" />
        {spots.map((s) => (
          <li key={s.id} className="-ml-0.75">
            <a href={`#${s.id}`} aria-current={now === s.id ? "location" : undefined} className={cn("flex min-h-9 items-center border-l-3 border-transparent px-3 text-body font-semibold text-ink-soft hover:text-ink focus-visible:focus-ring [--ring-offset:-3px] moving:gentle", now === s.id ? "font-bold text-ink group-not-data-marked/list:border-main" : "forced-colors:border-[Canvas]")}>{s.title}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
