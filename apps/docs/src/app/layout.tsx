import "@fontsource-variable/fredoka/index.css";
import "@jiab-ui/react/itim.css";
import "./globals.css";
import fredoka from "@fontsource-variable/fredoka/files/fredoka-latin-wght-normal.woff2";
import { defaultTheme, themes } from "@jiab-ui/tokens";
import type { Metadata, Viewport } from "next";
import { Providers } from "@/components/look";
import { homeSeo, siteAddress } from "@/docs/seo";

export const metadata: Metadata = {
  title: { default: "Jiab UI", template: "%s, Jiab UI" },
  description: homeSeo.en.text,
  metadataBase: new URL(siteAddress),
  applicationName: "Jiab UI",
  // nothing about "index" here: that is the default, and the 404 page says no
  robots: "max-image-preview:large",
};

export const viewport: Viewport = { themeColor: themes[defaultTheme].sky[0] };

// Runs before the first paint, so a saved theme never flashes. The key is LOOK_KEY in components/look.tsx
const restoreLook = `try{var l=JSON.parse(localStorage.getItem("jiab-look")||"{}"),d=document.documentElement.dataset;if(l.theme)d.theme=l.theme;if(l.mode)d.mode=l.mode;if(l.contrast)d.contrast=l.contrast;if(l.motion===false)d.motion="reduced"}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-theme={defaultTheme} data-scroll-behavior="smooth" suppressHydrationWarning>
      <body className="jiab bg-hill-4 text-body antialiased">
        {/* otherwise the browser only finds out about the font after the styles */}
        <link rel="preload" href={fredoka} as="font" type="font/woff2" crossOrigin="anonymous" />
        <script dangerouslySetInnerHTML={{ __html: restoreLook }} />
        <Providers>
          <div className="page-root">{children}</div>
        </Providers>
      </body>
    </html>
  );
}
