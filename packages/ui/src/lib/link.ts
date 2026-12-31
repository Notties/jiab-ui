import type { ElementType } from "react";

export interface LinkItem {
  /** What people read. */
  label: string;
  /** Where it goes. */
  href: string;
}

export interface LinkProps {
  /** Your router's link, such as `Link` from next/link. A plain <a> by default. */
  linkAs?: ElementType;
}
