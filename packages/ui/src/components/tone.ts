import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../lib/cn";
import type { SoundName } from "../lib/sound";

/** Shared by Button and IconButton: the same color always means the same thing. */
export const toneClasses = {
  primary: "bg-main text-on-main [--lip:var(--jiab-main-lip)] [--lip-size:5px]",
  coin: "bg-coin text-on-tone [--lip:color-mix(in_oklab,var(--jiab-coin),var(--jiab-on-tone)_38%)]",
  confirm: "bg-go text-on-tone [--lip:color-mix(in_oklab,var(--jiab-go),var(--jiab-on-tone)_38%)]",
  quiet: "bg-paper text-ink",
  ink: "bg-ink text-paper [--lip:color-mix(in_oklab,var(--jiab-ink),#000_45%)]",
  danger: "bg-paper text-error",
  link: "text-accent underline decoration-2 underline-offset-4",
} as const;

export type Tone = keyof typeof toneClasses;

/** Everything you can press: a white edge and a solid lip. It rises under the pointer, sinks while you hold it and springs back. */
export const pressable = "key springy cursor-pointer select-none focus-visible:focus-ring";
/** The whole look of something you press. A link is only underlined words, the rest are keys. `busy` keeps the look and stays still. */
export const pressLook = (tone: Tone, busy = false) => {
  if (tone === "link") return cn("cursor-pointer border-3 border-transparent hover:decoration-4 focus-visible:focus-ring moving:gentle", toneClasses.link);
  return cn(busy ? "key select-none focus-visible:focus-ring" : [pressable, "lively"], toneClasses[tone]);
};
/** Flat, with no lip: there is nothing to press. */
export const switchedOff = "cursor-default select-none border-3 border-panel-deep bg-panel-soft text-ink-soft focus-visible:focus-ring";

export const buttonStyles = cva("inline-flex items-center justify-center gap-2 py-1 text-center font-bold text-balance [&_svg]:shrink-0", {
  variants: {
    size: {
      sm: "min-h-12 rounded-3xl px-4.5 text-label [&_svg]:size-5.5 color-icon:size-7.5",
      md: "min-h-14 rounded-[1.75rem] px-6 text-label [&_svg]:size-5.5 color-icon:size-8",
      lg: "min-h-17 rounded-[2.125rem] px-8.5 text-2xl leading-tight [&_svg]:size-7 color-icon:size-10",
    },
    fullWidth: { true: "w-full", false: "" },
  },
  defaultVariants: { size: "md", fullWidth: false },
});

export type ButtonSize = NonNullable<VariantProps<typeof buttonStyles>["size"]>;
/** A big key sounds lower than a small one. */
export const keyTone: Record<ButtonSize, number> = { sm: 0.7, md: 0, lg: -0.8 };

/** Coins ring and underlined words are soft. Every other key sounds like a key. */
export const pressSound = (variant: Tone): SoundName => (variant === "coin" || variant === "link" ? variant : "tap");
