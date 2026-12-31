import { defaultTheme, themes } from "@jiab-ui/tokens";
import type { MetadataRoute } from "next";
import { homeSeo } from "@/docs/seo";

const [top, , bottom] = themes[defaultTheme].sky;

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Jiab UI",
    short_name: "Jiab UI",
    description: homeSeo.en.text,
    start_url: "/",
    display: "browser",
    background_color: bottom,
    theme_color: top,
    icons: [192, 512].map((size) => ({ src: `/icon-${size}.png`, sizes: `${size}x${size}`, type: "image/png" })),
  };
}
