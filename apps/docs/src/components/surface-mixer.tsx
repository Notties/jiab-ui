"use client";
import { cn, Select } from "@jiab-ui/react";
import { useState } from "react";
import { Art } from "./art";
import { Code } from "./code";

const swatch = "block size-9 rounded-[0.625rem]";
const grounds = [
  ["surface-paper", "Paper"], ["surface-panel", "Panel"], ["surface-tint", "Tint"], ["surface-bold", "Bold"], ["surface-sky", "Sky"], ["surface-hills", "Hills"], ["surface-night", "Night"],
  ["surface-wood", "Wood"], ["surface-cloth", "Picnic cloth"], ["surface-curtain", "Curtain"], ["bg-coin text-on-tone", "Coin"], ["bg-rare text-on-tone", "Rare"], ["bg-special text-on-tone", "Special"], ["bg-wrap-kraft text-on-tone", "Kraft paper"],
].map(([value = "", label = ""]) => ({ value, label, art: <span className={cn(swatch, value)} /> }));
// the swatches are small, so their patterns are too
const patterns = [
  { value: "none", label: "No pattern" },
  ...[
    ["pattern-dots", "Dots", "[--pattern-size:1.125rem]"], ["pattern-stripes", "Stripes", "[--pattern-size:0.5625rem]"], ["pattern-checks", "Checks", "[--pattern-size:0.5625rem]"], ["pattern-lines", "Lines", "[--pattern-size:0.5625rem]"],
    ["pattern-waves", "Waves", "[--pattern-size:2.25rem]"], ["pattern-stars", "Stars", "[--pattern-size:3.5rem]"], ["pattern-confetti", "Confetti", "[--pattern-size:4rem]"], ["pattern-rays", "Rays", ""],
  ].map(([value = "", label = "", size]) => ({ value, label, art: <span className={cn(swatch, "bg-common", value, size)} /> })),
];
const shapes = [
  { value: "raised", label: "Raised" }, { value: "key", label: "Key" }, { value: "stacked", label: "Stacked" }, { value: "scalloped", label: "Scalloped edge" },
  { value: "torn", label: "Torn edge" }, { value: "stamped", label: "Stamp" }, { value: "notched", label: "Ticket" },
];
const corners: Record<string, string> = { scalloped: "rounded-t-3xl", torn: "rounded-t-2xl", stamped: "", notched: "rounded-3xl [--notch:28%]" };

/** Pick a ground, a pattern and a shape, and take the classes home. */
export function SurfaceMixer() {
  const [ground, setGround] = useState("surface-curtain");
  const [pattern, setPattern] = useState("none");
  const [shape, setShape] = useState("scalloped");
  const cloth = ground === "surface-cloth";
  const cut = shape in corners;
  const look = [ground, !cloth && pattern !== "none" && pattern, shape, corners[shape] ?? "rounded-3xl"].filter(Boolean).join(" ");
  const inside = (
    <div className={cn("grid min-h-52 content-center justify-items-center gap-1 p-6 text-center", look)}>
      <Art name="chick" className="h-24 w-auto" />
      <b className="text-title">Jiab!</b>
    </div>
  );
  return (
    <div className="min-w-0 rounded-[1.75rem] border-3 border-panel-soft bg-panel p-1.5 text-ink">
      <div className="grid items-center gap-x-8 gap-y-9 px-2.5 py-7 sm:grid-cols-2 sm:px-7 sm:py-8">
        <div className="grid gap-4">
          <Select label="Ground" options={grounds} value={ground} onValueChange={setGround} />
          <Select label="Pattern" options={patterns} value={cloth ? "pattern-checks" : pattern} onValueChange={setPattern} disabled={cloth} />
          <Select label="Shape" options={shapes} value={shape} onValueChange={setShape} />
        </div>
        <div className="order-first pb-5 sm:order-none">{cut ? <div className="lifted">{inside}</div> : inside}</div>
      </div>
      <Code title="Your surface" code={cut ? `<div className="lifted">\n  <div className="${look}">Jiab!</div>\n</div>` : `<div className="${look}">Jiab!</div>`} />
    </div>
  );
}
