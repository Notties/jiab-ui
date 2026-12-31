import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { CozyParty } from "@/screens/cozy-party/cozy-party";

export const metadata: Metadata = { title: "Cozy Party" };
export const viewport: Viewport = { themeColor: "#1b2142", viewportFit: "cover", interactiveWidget: "resizes-content" };

export default function CozyPartyScreen() {
  return (
    <main>
      <h1 className="sr-only">Cozy Party</h1>
      <Suspense fallback={<div data-theme="campfire" className="surface-night h-dvh" />}>
        <CozyParty />
      </Suspense>
    </main>
  );
}
