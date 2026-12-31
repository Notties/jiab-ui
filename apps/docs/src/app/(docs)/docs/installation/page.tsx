import { Banner } from "@jiab-ui/react";
import type { Metadata } from "next";
import Link from "next/link";
import { Art } from "@/components/art";
import { C, Code } from "@/components/code";
import { Doc, Prose } from "@/components/doc";
import { PropsTable } from "@/components/props-table";
import props from "@/docs/props.json";
import { pageAt } from "@/docs/site";
import type { PropRow } from "../../../../../scripts/props";

const href = "/docs/installation";
export const metadata: Metadata = { title: "Installation", description: pageAt(href).page.text };

export default function InstallationPage() {
  return (
    <Doc
      href={href}
      art={<Art name="duck" eager />}
      intro={<Banner title="Not on npm yet">The library lives in this repository as workspace packages. An app next to them, such as apps/docs, can use it right away.</Banner>}
      sections={[
        {
          id: "add",
          title: "1. Add the packages",
          text: "In the package.json of an app in this repository. Then run bun install.",
          children: <Code title="package.json" code={`"dependencies": {
  "@jiab-ui/react": "workspace:*",
  "@jiab-ui/tokens": "workspace:*",
  "@fontsource-variable/fredoka": "^5"
}`} />,
        },
        {
          id: "next",
          title: "2. Tell Next.js to build them",
          children: <Code title="next.config.ts" code={`const nextConfig = {
  transpilePackages: ["@jiab-ui/react", "@jiab-ui/tokens"],
};

export default nextConfig;`} />,
        },
        {
          id: "styles",
          title: "3. Add the styles",
          text: "Tailwind does not look inside node_modules, so point it at the source of the library. The path starts at the CSS file.",
          children: <Code title="globals.css" code={`@import "tailwindcss";
@import "@jiab-ui/tokens/themes.css";
@import "@jiab-ui/tokens/tailwind.css";
@import "@jiab-ui/react/styles.css";

@source "../../../../packages/ui/src";`} />,
        },
        {
          id: "provider",
          title: "4. Wrap the app",
          text: "The provider runs toasts, tooltips and sound. The jiab class sets the font and the text color. Itim, the font for Thai, comes with the library.",
          children: (
            <>
              <Code title="layout.tsx" code={`import "@fontsource-variable/fredoka/index.css";
import "@jiab-ui/react/itim.css";
import "./globals.css";
import { JiabProvider } from "@jiab-ui/react";

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="rice-paper">
      <body className="jiab">
        <JiabProvider>{children}</JiabProvider>
      </body>
    </html>
  );
}`} />
              <PropsTable name="JiabProvider" rows={(props as Record<string, PropRow[]>).JiabProvider!} />
            </>
          ),
        },
        {
          id: "use",
          title: "5. Use it",
          children: (
            <>
              <Code title="page.tsx" code={`"use client";
import { Button, useToast } from "@jiab-ui/react";

export default function Page() {
  const toast = useToast();
  return <Button onClick={() => toast.show({ title: "You drew Mali!" })}>Draw a name</Button>;
}`} />
              <Prose><p>Next: <Link href="/docs/theming">pick a theme</Link>, or look at <Link href="/components">all components</Link>. For links, components take <C>linkAs</C> or <C>render</C>, so your router stays in charge.</p></Prose>
            </>
          ),
        },
      ]}
    />
  );
}
