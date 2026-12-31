import type { ComponentProps, CSSProperties, ReactNode } from "react";
import { cn } from "../lib/cn";

const sizes = {
  /** The hills keep a height that suits the top of a page. */
  page: "[--flags:5.75rem] [--hills:clamp(6.5rem,15cqw,11.75rem)]",
  /** The hills take the lower half, whatever the size of the picture. */
  picture: "[--flags:0rem] [--hills:46%]",
} as const;

export interface SceneProps extends ComponentProps<"div"> {
  /** Who stands on the hill. Their feet are behind the hill in front. */
  standing?: ReactNode;
  /** Flags across the sky, or a CSS color to make them all one color. At night they are small lights. */
  flags?: boolean | string;
  /** Where the sun and the moon are. Move them when something lies in front. */
  sun?: "right" | "middle";
  /** "page" for the top of a page, "picture" for a small picture on a card. */
  size?: keyof typeof sizes;
  /** What lies on top: a NavBar, a heading, a form. */
  children?: ReactNode;
}

/** A sky with two hills. By day the sun is out, at night the moon and the stars. The front hill has the color `surface-hills` starts with, so a page can go on below it. */
export function Scene({ standing, flags = false, sun = "right", size = "page", className, children, ...props }: SceneProps) {
  const small = size === "picture";
  return (
    <div data-jiab="scene" className={cn("surface-sky @container relative isolate overflow-hidden", className)} {...props}>
      <div aria-hidden="true" className={cn("pointer-events-none absolute inset-0 -z-1", sizes[size])}>
        <Stars className={small ? "h-3/5" : "h-3/5 @max-3xl:h-28"} />
        <SunAndMoon className={small ? "top-[9%] right-[8%] w-[17%] max-w-14" : cn("top-28 w-[13%] max-w-24", sun === "right" ? "right-[11%]" : "right-[11%] @5xl:right-auto @5xl:left-[43%] @5xl:max-w-20")} />
        <Cloud className={small ? "top-[24%] left-[7%] w-[26%] max-w-24 opacity-80" : "top-34 left-[-3%] w-[20%] max-w-44 opacity-70"} />
        <Cloud className={small ? "top-[8%] left-[44%] w-[17%] max-w-16 opacity-60" : "top-52 left-[56%] w-[13%] max-w-28 opacity-60 @max-3xl:hidden"} />
        {flags && <Flags color={typeof flags === "string" ? flags : undefined} />}
        <Hill d="M0 70C180 10 380 26 600 64S1010 40 1200 84V190H0z" className="fill-hill-1" />
        {/* in a very wide picture they do not grow out of the top */}
        {standing && (
          <div className="absolute inset-x-[4%] top-0 bottom-[calc(var(--hills)*0.3)] flex justify-center">
            <div className={cn("flex h-full items-end justify-center", small ? "aspect-[2.6/1] max-w-full" : "w-full")}>{standing}</div>
          </div>
        )}
        <Hill d="M0 128C240 84 520 98 760 128S1080 142 1200 112V190H0z" className="fill-hill-2" />
      </div>
      {children}
    </div>
  );
}

const Hill = ({ d, className }: { d: string; className: string }) => (
  <svg className="absolute -bottom-px left-0 h-(--hills) w-full" viewBox="0 0 1200 190" preserveAspectRatio="none"><path d={d} className={className} /></svg>
);

const Cloud = ({ className }: { className: string }) => (
  <svg className={cn("absolute fill-white night:fill-edge", className)} viewBox="0 -4 200 80"><path d="M38 74A25 25 0 0 1 36 24.500A34 34 0 0 1 99 17A25 25 0 0 1 141 27A24 24 0 0 1 166 74z" /></svg>
);

const SunAndMoon = ({ className }: { className: string }) => (
  <svg viewBox="0 0 100 100" className={cn("absolute overflow-visible", className)}>
    <g className="fill-coin night:hidden">
      <circle cx="50" cy="50" r="62" opacity=".16" />
      <circle cx="50" cy="50" r="33" />
      <circle cx="50" cy="50" r="33" fill="#fff" opacity=".28" />
      {Array.from({ length: 10 }, (_, i) => <rect key={i} x="46" y="-7" width="8" height="15" rx="4" opacity=".75" transform={`rotate(${i * 36} 50 50)`} />)}
    </g>
    <g className="hidden night:block" fill="#ffe9b0">
      <circle cx="50" cy="50" r="60" opacity=".1" />
      <circle cx="50" cy="50" r="40" />
      <g fill="#f3cf86"><circle cx="38" cy="40" r="8" /><circle cx="62" cy="58" r="10" /><circle cx="60" cy="32" r="4.500" /><circle cx="38" cy="66" r="5" /></g>
    </g>
  </svg>
);

const stars = [[60, 40, 2], [118, 130, 1.5], [160, 88, 2.4], [292, 34, 1.6], [330, 118, 2], [396, 70, 1.6], [500, 110, 2.2], [548, 36, 1.5], [604, 150, 1.6], [742, 104, 2], [806, 50, 2.2], [872, 128, 1.6], [936, 60, 1.6], [980, 26, 2], [1072, 82, 2.4], [1120, 160, 1.6]] as const;

const Stars = ({ className }: { className: string }) => (
  <svg className={cn("absolute inset-x-0 top-0 hidden w-full fill-coin/80 night:block", className)} viewBox="0 0 1200 300" preserveAspectRatio="xMidYMin slice">
    {stars.map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} />)}
  </svg>
);

/** One bow of the string, with the flags that hang from it: where, how far down, and how much they lean. */
const hung = [[24, 13, 14], [66, 27, 8], [108, 33, 2], [150, 32, -5], [192, 23, -11], [226, 11, -16]] as const;
const tones = ["fill-special", "fill-coin", "fill-go", "fill-rare", "fill-common", "fill-bright"];

const Flags = ({ color }: { color?: string }) => (
  <div className="absolute inset-x-0 top-(--flags) flex justify-center moving:[&_path]:transition-[fill] moving:[&_path]:duration-500" style={{ "--art": color } as CSSProperties}>
    {Array.from({ length: 11 }, (_, bow) => (
      <svg key={bow} viewBox="0 0 250 72" className="-mx-px w-62.5 flex-none">
        <path d="M0 2Q125 64 250 2" fill="none" className="stroke-lip" strokeWidth="2.500" />
        {hung.map(([x, y, lean], i) => (
          <g key={x} transform={`translate(${x} ${y}) rotate(${lean})`}>
            <path d="M-12 0H12Q14 0 13 2.500L2 25Q0 28-2 25L-13 2.500Q-14 0-12 0z" className={cn("night:hidden", color ? (i % 2 ? "fill-bright" : "fill-(--art)") : tones[(bow + i) % tones.length])} />
            <g className="hidden fill-coin night:block"><circle cy="7" r="13" opacity=".2" /><circle cy="7" r="5.500" /></g>
          </g>
        ))}
      </svg>
    ))}
  </div>
);
