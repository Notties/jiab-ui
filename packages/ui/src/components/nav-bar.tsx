"use client";
import { useState, type ComponentProps, type ReactNode } from "react";
import { MenuIcon } from "../icons";
import { cn } from "../lib/cn";
import type { LinkItem, LinkProps } from "../lib/link";
import { useSound } from "../lib/sound";
import { useMarker } from "../lib/use-marker";
import { Drawer } from "./drawer";
import { IconButton } from "./icon-button";

export interface NavBarProps extends Omit<ComponentProps<"header">, "children">, LinkProps {
  /** Logo and name, usually a link to the first page. */
  brand: ReactNode;
  /** Two to six pages. */
  links: readonly LinkItem[];
  /** The `href` of the page you are on. */
  current?: string;
  /** One or two buttons on the right. On a narrow bar they move into the menu. */
  actions?: ReactNode;
  /** Stays on top while the page scrolls. */
  sticky?: boolean;
  /** Name of the navigation, for screen readers. */
  label?: string;
  /** Name of the menu button. */
  menuLabel?: string;
}

const chosen = "aria-[current=page]:bg-panel-soft aria-[current=page]:contrast-line";
const linkBase = "flex min-h-12 items-center rounded-2xl font-semibold text-ink-soft hover:text-ink focus-visible:focus-ring aria-[current=page]:font-bold aria-[current=page]:text-ink forced-colors:aria-[current=page]:underline moving:gentle";

/** The bold word is always measured, so the row does not move when a link becomes bold. */
const SameWidth = ({ children }: { children: ReactNode }) => (
  <span className="grid text-center *:[grid-area:1/1]"><span>{children}</span><span aria-hidden="true" className="invisible font-bold">{children}</span></span>
);

/** The top of a website. It looks at its own width: when the links no longer fit, they move into a menu. */
export function NavBar({ brand, links, current, actions, sticky, label = "Main", menuLabel = "Menu", linkAs: Link = "a", className, ...props }: NavBarProps) {
  const [open, setOpen] = useState(false);
  const play = useSound();
  const row = useMarker<HTMLUListElement>(current);
  return (
    <header className={cn("@container w-full", sticky && "sticky top-3 z-30", className)} {...props}>
      <div data-jiab="nav-bar" className="surface-panel flex min-h-18 items-center gap-3 raised rounded-[1.625rem] py-2 pr-2.5 pl-4">
        <div className="min-w-0 flex-1 text-title font-bold @3xl:flex-none">{brand}</div>
        <nav aria-label={label} className="hidden flex-1 @3xl:block">
          <ul ref={row} className="group/row relative flex flex-wrap justify-center gap-1">
            {/* one pill for all links: it slides to the page you open */}
            <li aria-hidden="true" className="glider rounded-2xl bg-panel-soft contrast-line" />
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} aria-current={l.href === current ? "page" : undefined} onClick={() => play("tab")} className={cn(linkBase, "relative px-4 text-lead [--ring-offset:0px] group-not-data-marked/row:aria-[current=page]:bg-panel-soft")}>
                  <SameWidth>{l.label}</SameWidth>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        {actions && <div className="hidden flex-none items-center gap-2.5 @3xl:flex">{actions}</div>}
        <div className="flex-none @3xl:hidden">
          <Drawer
            open={open}
            onOpenChange={setOpen}
            title={menuLabel}
            trigger={<IconButton size="sm" label={menuLabel} icon={<MenuIcon />} sound={false} />}
            actions={actions}
          >
            <nav aria-label={label}>
              <ul className="grid gap-1">
                {links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} aria-current={l.href === current ? "page" : undefined} onClick={() => { play("tab"); setOpen(false); }} className={cn(linkBase, chosen, "min-h-14 px-4 text-label [--ring-offset:-3px]")}>{l.label}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          </Drawer>
        </div>
      </div>
    </header>
  );
}
