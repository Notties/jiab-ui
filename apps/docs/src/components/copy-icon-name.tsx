"use client";
import { useToast } from "@jiab-ui/react";
import type { ReactNode } from "react";

/** Pressing it copies the code of one line icon. */
export function CopyIconName({ name, children }: { name: string; children: ReactNode }) {
  const toast = useToast();
  const copy = async () => {
    const code = `<${name} />`;
    try {
      await navigator.clipboard.writeText(code);
      toast.show({ title: "Copied", text: code, tone: "success", seconds: 3 });
    } catch {
      toast.show({ title: "Could not copy", text: code, tone: "danger" });
    }
  };
  return <button type="button" onClick={copy} className="grid w-full cursor-pointer justify-items-center gap-2 rounded-2xl px-1 pt-4 pb-3 text-note font-semibold hover:bg-panel-soft focus-visible:focus-ring moving:gentle">{children}</button>;
}
