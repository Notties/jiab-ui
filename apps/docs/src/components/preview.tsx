"use client";
import { useState, useSyncExternalStore } from "react";
import { Demo } from "./demo";

const never = () => () => {};
const onServer = typeof window === "undefined";
/** The browser puts the last touch to these: it measures where the marker goes, or knows what day it is. */
const unfinished = ["tabs", "date-picker", "table", "carousel", "countdown"];

/**
 * An example to look at, not to use: a picture of it on the page of all components.
 * The server draws it. On the first visit that drawing simply stays, so the browser does not load and start over 40 examples nobody can press.
 */
export function Preview({ slug, name }: { slug: string; name: string }) {
  const drawn = useSyncExternalStore(never, () => false, () => true);
  const [first] = useState(drawn);
  if (first && !onServer && !unfinished.includes(slug)) return <div suppressHydrationWarning className="contents" dangerouslySetInnerHTML={{ __html: "" }} />;
  return <div className="contents"><Demo slug={slug} name={name} /></div>;
}
