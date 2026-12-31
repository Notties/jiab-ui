import { cn } from "@jiab-ui/react";
import { highlight } from "@/docs/highlight";
import { CopyButton } from "./copy-button";

/** A block of code with a copy button. `title` is usually the file it belongs in. `bare` leaves the button to whoever shows the code. */
export function Code({ code, title, bare, className }: { code: string; title?: string; bare?: boolean; className?: string }) {
  return (
    <div className={cn("relative flex min-w-0 items-start rounded-[1.375rem] bg-dark text-white forced-colors:border-2 [--ring:#fff]", className)}>
      <div className="min-w-0 flex-1">
        {title && <p className="pt-4 pl-5 text-note font-semibold wrap-break-word text-white/75">{title}</p>}
        <pre tabIndex={0} role="group" aria-label={title ? `Code for ${title}` : "Code"} className="overflow-x-auto rounded-[inherit] [scrollbar-color:rgb(255_255_255/0.4)_transparent] [scrollbar-width:thin] py-5 pr-18 pl-5 sm:pr-2 font-mono text-[0.9375rem] leading-relaxed focus-visible:focus-ring [--ring-offset:-5px]"><code>{highlight(code)}</code></pre>
      </div>
      {!bare && <div className="flex-none pt-1.75 pr-2 pl-1.5 max-sm:absolute max-sm:top-0 max-sm:right-0"><CopyButton code={code} label={title ? `Copy ${title}` : "Copy code"} /></div>}
    </div>
  );
}

/** A name from the code, inside a sentence. */
export const C = ({ children }: { children: string }) => <code className="rounded-lg bg-panel-soft px-1.5 py-0.5 font-mono text-[0.92em] wrap-break-word">{children}</code>;
