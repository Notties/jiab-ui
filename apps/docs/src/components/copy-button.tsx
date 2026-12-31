"use client";
import { CopyIcon, IconButton, useToast } from "@jiab-ui/react";

export function CopyButton({ code, label = "Copy code" }: { code: string; label?: string }) {
  const toast = useToast();
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      toast.show({ title: "Copied", tone: "success", sound: "copy", seconds: 3 });
    } catch {
      toast.show({ title: "Could not copy", text: "Select the code and copy it by hand.", tone: "danger" });
    }
  };
  return <IconButton size="sm" label={label} icon={<CopyIcon />} sound={false} onClick={copy} />;
}
