"use client";
import { useEffect } from "react";

/** What moves by itself rests while you cannot see it. Give a part of the page `data-live` and it takes part. */
export function Rest() {
  useEffect(() => {
    const eye = new IntersectionObserver((seen) => {
      for (const { target, isIntersecting } of seen) target.toggleAttribute("data-away", !isIntersecting);
    }, { rootMargin: "80px" });
    document.querySelectorAll("[data-live]").forEach((part) => eye.observe(part));
    return () => eye.disconnect();
  }, []);
  return null;
}
