import { createTheme, defaultTheme, themes } from "@jiab-ui/tokens";
import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { GiftDrawDemo } from "@/screens/gift-draw/demo";

export const metadata: Metadata = { title: "Gift draw demo" };

// the bar at the top of the demo is the ink of the theme, and the keyboard makes the page shorter, so the main button stays above it
export const viewport: Viewport = { themeColor: createTheme(themes[defaultTheme]).ink, viewportFit: "cover", interactiveWidget: "resizes-content" };

export default function GiftDrawPage() {
  return (
    <main>
      <h1 className="sr-only">Gift draw demo</h1>
      <Suspense fallback={<div className="surface-sky h-dvh" />}>
        <GiftDrawDemo />
      </Suspense>
    </main>
  );
}
