import type { Metadata, Viewport } from "next";
import { notSearched } from "@/docs/seo";
import { PartyScreen } from "@/screens/party/screen";

export const metadata: Metadata = { title: "Party island", ...notSearched };

// the map fills the phone, also behind the notch, and a double tap on a button must not zoom
export const viewport: Viewport = { themeColor: "#93dfe9", viewportFit: "cover", interactiveWidget: "resizes-content" };

export default function PartyPage() {
  return (
    <main>
      <h1 className="sr-only">Party island</h1>
      <PartyScreen />
    </main>
  );
}
