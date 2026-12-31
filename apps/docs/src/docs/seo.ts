import type { Metadata } from "next";
import { componentCount, pageAt } from "./site";

const { SITE_URL, VERCEL_PROJECT_PRODUCTION_URL: vercel, AWS_APP_ID: amplify, AWS_BRANCH: branch } = process.env;

/** Where the site is on the web. Set SITE_URL when you build it. Vercel and Amplify tell their own address. */
export const siteAddress = new URL(SITE_URL || (vercel ? `https://${vercel}` : amplify && branch ? `https://${branch.replaceAll("/", "-")}.${amplify}.amplifyapp.com` : "http://localhost:3000")).origin;

/** The home page in every language it has. */
export const homes = { en: "/", th: "/th", "x-default": "/" } as const;

export const homeSeo = {
  en: {
    title: "Jiab UI: cozy React components for websites, games and parties",
    text: `${componentCount} open source React components and 166 color icons that look like a cozy game. Nine themes, day and night, for Tailwind CSS 4. MIT license.`,
  },
  th: {
    title: "Jiab UI คอมโพเนนต์ React น่ารักสไตล์เกม รองรับภาษาไทย",
    text: `คอมโพเนนต์ React แบบโอเพนซอร์ส ${componentCount} ตัว กับไอคอนสี 166 แบบ หน้าตากลมมนเหมือนเกมน่ารัก ๆ มี 9 ธีมทั้งกลางวันและกลางคืน ใช้กับ Tailwind CSS 4 ใช้ฟรีแบบ MIT`,
  },
} as const;

/** One picture for each part of the site, made by `bun run share`. */
export const sharePicture = (id: string) => ({ url: `/share/${id}.jpg`, width: 1200, height: 630 });

const card = (href: string, title: string, description: string, picture: string, alt: string, lang: "en" | "th" = "en"): Metadata => {
  const images = [{ ...sharePicture(picture), alt }];
  return {
    description,
    openGraph: { type: "website", siteName: "Jiab UI", locale: lang === "th" ? "th_TH" : "en_US", url: href, title, description, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
};

export function homeMeta(lang: "en" | "th"): Metadata {
  const { title, text } = homeSeo[lang];
  const meta = card(homes[lang], title, text, lang === "th" ? "home-th" : "home", lang === "th" ? "นาก ลูกเจี๊ยบ และตุ๊กแก ยืนบนเนินหญ้า" : "An otter, a chick and a gecko on a green hill", lang);
  return {
    ...meta,
    title: { absolute: title },
    alternates: { canonical: homes[lang], languages: homes },
    openGraph: { ...meta.openGraph, alternateLocale: lang === "th" ? "en_US" : "th_TH" },
  };
}

const more: Record<string, string> = {
  start: "Part of the guide to Jiab UI, an open source React component library.",
  foundations: "The base of Jiab UI, an open source React component library.",
  components: `${componentCount} open source React components for Tailwind CSS 4, with live examples.`,
  pages: "A ready-made React page to copy, built with Jiab UI.",
  examples: "A live React example, built with Jiab UI.",
};

/** What a search engine and a shared link say about a page. The words come from the list of pages. */
export function pageMeta(href: string): Metadata {
  const { page, part } = pageAt(href);
  const isComponent = href.startsWith("/components/");
  const title = isComponent ? `${page.title} React component` : href === "/components" ? "All React components" : page.title;
  const text = `${page.text} ${more[part.id] ?? "Open source React component with live examples, code to copy, props and accessibility notes."}`;
  return { title, ...card(href, `${title}, Jiab UI`, text, part.id, `${part.title}, a part of Jiab UI`), alternates: { canonical: href } };
}

/** The same thing is shown inside the examples, so only that page belongs in a search. */
export const notSearched: Metadata = { robots: { index: false, follow: true } };
