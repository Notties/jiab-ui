import type { ComponentProps, ReactNode } from "react";
import { cn } from "../lib/cn";
import type { LinkItem, LinkProps } from "../lib/link";
import { LinkSound } from "./link-sound";

export interface FooterGroup {
  /** The heading of the list. */
  title: string;
  /** Small picture before the title. */
  icon?: ReactNode;
  /** The pages in this list. */
  links: readonly LinkItem[];
}

export interface FooterProps extends Omit<ComponentProps<"footer">, "children">, LinkProps {
  /** Logo and name. */
  brand: ReactNode;
  /** One or two sentences under the name. */
  text?: ReactNode;
  /** Lists of links, each with a title. */
  groups?: readonly FooterGroup[];
  /** The last line, such as the copyright. */
  end?: ReactNode;
  /** Without its own edge and corners, for a page that ends in one wide band. */
  flat?: boolean;
}

/** The bottom of a website: who you are and where everything is. */
export function Footer({ brand, text, groups = [], end, flat, linkAs: Link = "a", className, ...props }: FooterProps) {
  return (
    <footer data-jiab="footer" className={cn("surface-panel @container w-full", !flat && "raised rounded-[1.625rem] px-5 py-6 sm:px-7 sm:py-8", className)} {...props}>
      <div className="grid gap-x-10 gap-y-7 @2xl:grid-cols-[minmax(0,1.2fr)_minmax(0,2fr)]">
        <div>
          <div className="text-title font-bold">{brand}</div>
          {text && <p className="mt-2.5 max-w-[22rem] text-body text-pretty text-ink-soft">{text}</p>}
        </div>
        <LinkSound>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(8.5rem,1fr))] gap-x-6 gap-y-5">
            {groups.map((g) => (
              <nav key={g.title} aria-label={g.title} className="group/links">
                <p aria-hidden="true" className="mb-1 flex min-h-8 items-center gap-2 text-lead font-bold color-icon:size-8 moving:[&>svg]:gentle moving:group-hover/links:[&>svg]:-rotate-10 moving:group-hover/links:[&>svg]:scale-115">{g.icon}{g.title}</p>
                <ul>
                  {g.links.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} className="flex min-h-11 w-fit min-w-11 items-center rounded-lg text-body font-semibold text-ink-soft underline decoration-transparent decoration-2 underline-offset-4 hover:text-ink hover:decoration-current focus-visible:focus-ring moving:gentle moving:hover:translate-x-1">{l.label}</Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </LinkSound>
      </div>
      {end && <div className="mt-6 border-t-3 border-panel-soft pt-4 text-note text-ink-soft">{end}</div>}
    </footer>
  );
}
