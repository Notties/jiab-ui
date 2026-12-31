import type { ComponentProps, ReactNode } from "react";
import { cn } from "../lib/cn";

export interface EmptyStateProps extends Omit<ComponentProps<"div">, "title"> {
  /** A picture on top. */
  art?: ReactNode;
  /** What is missing, in a few words. */
  title: ReactNode;
  /** Heading level, so it fits the page around it. */
  as?: "h1" | "h2" | "h3" | "p";
  /** Why it is empty and what to do next. */
  children?: ReactNode;
  /** One or two buttons. */
  actions?: ReactNode;
}

/** For a list with nothing in it, a search without results, or a page that is not there. */
export function EmptyState({ art, title, as: As = "h3", children, actions, className, ...props }: EmptyStateProps) {
  return (
    <div data-jiab="empty-state" className={cn("group/empty flex w-full flex-col items-center slot rounded-[1.625rem] px-5 py-8 text-center", className)} {...props}>
      {/* it stands on the ground, and hops up to say hello */}
      {art && (
        <div className="relative isolate mb-5 flex h-30 items-end justify-center before:absolute before:-bottom-1.5 before:-z-1 before:h-4 before:w-26 before:rounded-[50%] before:bg-panel-deep *:max-h-full color-icon:size-full moving:before:gentle moving:*:gentle moving:group-hover/empty:before:scale-75 moving:group-hover/empty:*:-translate-y-2.5 moving:group-hover/empty:*:-rotate-4">
          {art}
        </div>
      )}
      <As className="text-title font-bold text-balance">{title}</As>
      {children && <div className="mt-2 max-w-[26rem] text-lead text-balance">{children}</div>}
      {actions && <div className="mt-5 flex flex-wrap justify-center gap-3.5">{actions}</div>}
    </div>
  );
}
