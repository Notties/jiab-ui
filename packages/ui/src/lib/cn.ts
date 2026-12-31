import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// tailwind-merge has to know our own text sizes, or it reads `text-label` as a color. The same goes for our movements
const merge = extendTailwindMerge({
  extend: {
    theme: { ease: ["squish", "soft", "glide", "gentle"] },
    classGroups: { "font-size": [{ text: ["note", "body", "lead", "label", "title"] }], transition: ["springing", "gentle"] },
  },
});

/** Joins class names. A later Tailwind class wins over an earlier one for the same property. */
export const cn = (...inputs: ClassValue[]) => merge(clsx(inputs));
