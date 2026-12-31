"use client";
import { createElement, lazy, type ComponentType } from "react";
import { Wait } from "./wait";

const known = new Map<string, ComponentType>();
/** An example from src/demos. Every file is loaded on its own, so a page only carries the examples it shows. */
function demo(slug: string, name: string) {
  const key = `${slug} ${name}`;
  let found = known.get(key);
  if (!found) known.set(key, (found = lazy(async () => ({ default: ((await import(`@/demos/${slug}`)) as Record<string, ComponentType>)[name]! }))));
  return found;
}

export const Demo = ({ slug, name }: { slug: string; name: string }) => <Wait>{createElement(demo(slug, name))}</Wait>;
