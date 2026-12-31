import type { MetadataRoute } from "next";
import { homes, siteAddress } from "@/docs/seo";
import { pages } from "@/docs/site";

const at = (href: string) => (href === "/" ? siteAddress : siteAddress + href);

export default function sitemap(): MetadataRoute.Sitemap {
  const languages = Object.fromEntries(Object.entries(homes).map(([lang, href]) => [lang, at(href)]));
  return [
    { url: at(homes.en), alternates: { languages } },
    { url: at(homes.th), alternates: { languages } },
    ...pages.map(({ href }) => ({ url: at(href) })),
  ];
}
