import type { ReactNode } from "react";
import { BackToDocs } from "@/components/back-to-docs";

/** The ready-made pages, as somebody's own website would show them. */
export default function ReadyPages({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <BackToDocs />
    </>
  );
}
