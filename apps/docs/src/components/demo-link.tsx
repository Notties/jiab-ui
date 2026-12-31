"use client";
import { useToast } from "@jiab-ui/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore, type ComponentProps } from "react";

let place: string | null = null;
const watchers = new Set<() => void>();
const goTo = (href: string) => {
  place = href;
  for (const tell of watchers) tell();
};
const watch = (tell: () => void) => {
  watchers.add(tell);
  return () => {
    watchers.delete(tell);
    // the next page starts fresh
    if (watchers.size === 0) place = null;
  };
};

/** Where the last DemoLink went. The code on the page shows usePathname from next/navigation instead. */
export const useDemoPath = (start: string) => useSyncExternalStore(watch, () => place, () => null) ?? start;

/** A link inside a demo. It stays on the page and says where it would go. The code on the page shows Link from next/link instead. */
export function DemoLink({ href = "", onClick, children, ...props }: ComponentProps<"a">) {
  const toast = useToast();
  const here = usePathname();
  // the ready-made pages lead to each other
  if (href.startsWith("/screens/") && here.startsWith("/screens/")) return <Link href={href} onClick={onClick} {...props}>{children}</Link>;
  return (
    <a
      href={href}
      onClick={(event) => {
        event.preventDefault();
        onClick?.(event);
        goTo(href);
        toast.show({ title: `Goes to ${href}`, seconds: 2 });
      }}
      {...props}
    >
      {children}
    </a>
  );
}
