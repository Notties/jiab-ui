import type { ReactNode } from "react";

export function Caption({ text, children }: { text: string; children: ReactNode }) {
  return (
    <div className="grid justify-items-center gap-2.5 text-center text-note font-medium text-ink-soft">
      {children}
      <span>{text}</span>
    </div>
  );
}
