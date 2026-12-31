import type { ComponentProps, ReactNode } from "react";
import { ChevronRightIcon } from "../icons";
import { cn } from "../lib/cn";
import { langOf } from "../lib/lang";
import type { LinkItem, LinkProps } from "../lib/link";
import { LinkSound } from "./link-sound";

export interface BreadcrumbsProps extends Omit<ComponentProps<"nav">, "children">, LinkProps {
  /** From the first page to this one, each with a small `icon` if you like. The last one is the page you are on, so it is not a link. */
  items: readonly (Pick<LinkItem, "label"> & { href?: string; icon?: ReactNode })[];
  /** Name of the navigation, for screen readers. */
  label?: string;
}

const crumb = "flex items-center gap-1.5 rounded-full [&>svg]:size-5 [&>svg]:flex-none color-icon:-ml-1 color-icon:size-7";

/** The way back up, when pages sit inside pages. */
export function Breadcrumbs({ items, label = "Breadcrumbs", linkAs: Link = "a", className, ...props }: BreadcrumbsProps) {
  return (
    <nav data-jiab="breadcrumbs" aria-label={label} className={cn("forced-colors:border-0", className)} {...props}>
      <LinkSound>
        {/* a sign of its own, so the words are readable on a sky or a picture too */}
        <ol className="flex w-fit max-w-full flex-wrap items-center gap-y-1 surface-paper key rounded-[1.75rem] px-1 pt-0.5 pb-1.25 text-body font-semibold">
          {items.map((item, i) => {
            const last = i === items.length - 1;
            return (
              <li key={`${i}-${item.label}`} className="group/crumb flex min-w-0 items-center">
                {last || !item.href ? (
                  <span aria-current={last ? "page" : undefined} lang={langOf(item.label)} className={cn(crumb, "wrap-anywhere", last ? "ml-1.5 min-h-10 border-3 px-3.5 font-bold picked" : "min-h-11 px-3 text-ink-soft")}>{item.icon}{item.label}</span>
                ) : (
                  <Link href={item.href} lang={langOf(item.label)} className={cn(crumb, "lively min-h-11 px-3 text-ink hover:bg-panel-soft focus-visible:focus-ring forced-colors:underline [--ring-offset:-2px] moving:gentle")}>{item.icon}{item.label}</Link>
                )}
                {/* points the way, and a little further when you reach for the page before it */}
                {!last && <ChevronRightIcon className="-mx-0.5 size-4.5 flex-none text-ink-soft forced-colors:text-[CanvasText] moving:gentle moving:group-hover/crumb:translate-x-1" />}
              </li>
            );
          })}
        </ol>
      </LinkSound>
    </nav>
  );
}
