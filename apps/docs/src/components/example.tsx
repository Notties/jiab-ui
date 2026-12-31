import { ChevronDownIcon, cn } from "@jiab-ui/react";
import type { ReactNode } from "react";
import { Code } from "./code";
import { CopyButton } from "./copy-button";

/** What it looks like, and the code that makes it, folded away until somebody wants it. */
export function Example({ code, stack, className, children }: { code?: string; stack?: boolean; className?: string; children: ReactNode }) {
  return (
    <div className="min-w-0 rounded-[1.75rem] border-3 border-panel-soft bg-panel p-1.5 text-ink">
      <div className={cn("min-w-0 px-2.5 py-7 sm:px-7 sm:py-8", stack ? "grid grid-cols-1 gap-5" : "flex flex-wrap items-center gap-x-5 gap-y-4.5", className)}>{children}</div>
      {code && (
        <div className="relative">
          <details className="fold group">
            <summary className="flex min-h-15 cursor-pointer items-center gap-2.5 rounded-[1.375rem] bg-panel-soft pr-16 pl-5 font-bold marker:content-none hover:bg-panel-deep focus-visible:focus-ring moving:gentle">
              <ChevronDownIcon className="size-5.5 flex-none text-accent group-open:rotate-180 moving:gentle moving:group-open:springing" />
              <span className="group-open:hidden">Show code</span>
              <span className="hidden group-open:inline">Hide code</span>
            </summary>
            <Code bare code={code} className="mt-1.5" />
          </details>
          <div className="absolute top-1.5 right-2"><CopyButton code={code} /></div>
        </div>
      )}
    </div>
  );
}
