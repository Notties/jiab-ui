import { cn } from "@jiab-ui/react";
import type { CSSProperties, ReactNode } from "react";

/** The moon and some stars. They only come out at night. */
export function NightSky({ className }: { className?: string }) {
  return (
    <span aria-hidden="true" className={cn("pointer-events-none absolute inset-x-0 top-0 hidden h-3/5 night:block", className)}>
      {/* a whole picture can fade without being drawn again, a circle inside it cannot. So the stars twinkle in four groups */}
      {[0, 1, 2, 3].map((group) => (
        <svg key={group} className="absolute size-full fill-coin/80 moving:animate-twinkle" style={{ "--beat": `${group * -1.15}s` } as CSSProperties} preserveAspectRatio="xMidYMin slice" viewBox="0 0 1200 300">
          {stars.map(([x, y, r], i) => i % 4 === group && <circle key={x} cx={x} cy={y} r={r} />)}
        </svg>
      ))}
      <svg className="absolute size-full" preserveAspectRatio="xMidYMin slice" viewBox="0 0 1200 300">
        <g className="fill-coin">
          {[[214, 58, 1], [668, 40, 0.8], [1010, 150, 0.9], [560, 214, 0.7]].map(([x, y, s]) => (
            <path key={x} transform={`translate(${x} ${y}) scale(${s})`} d="M0-11Q1.600-1.600 11 0Q1.600 1.600 0 11Q-1.600 1.600-11 0Q-1.600-1.600 0-11z" />
          ))}
        </g>
      </svg>
    </span>
  );
}
const stars = [[60, 40, 2], [118, 130, 1.5], [160, 88, 2.4], [292, 34, 1.6], [330, 118, 2], [396, 70, 1.6], [500, 110, 2.2], [548, 36, 1.5], [604, 150, 1.6], [742, 104, 2], [806, 50, 2.2], [872, 128, 1.6], [936, 60, 1.6], [980, 26, 2], [1072, 82, 2.4], [1120, 160, 1.6], [1160, 44, 1.8]] as const;

/** By day. The rays go around so slowly that you only notice when you look away. */
export function Sun({ className }: { className?: string }) {
  return (
    <span aria-hidden="true" className={cn("pointer-events-none absolute fill-coin night:hidden", className)}>
      <svg viewBox="0 0 100 100" className="block w-full overflow-visible">
        <circle cx="50" cy="50" r="62" opacity=".16" />
        <circle cx="50" cy="50" r="33" />
        <circle cx="50" cy="50" r="33" fill="#fff" opacity=".28" />
      </svg>
      <svg viewBox="0 0 100 100" className="absolute inset-0 size-full overflow-visible opacity-75 moving:animate-[spin_90s_linear_infinite]">
        {Array.from({ length: 10 }, (_, i) => <rect key={i} x="46" y="-7" width="8" height="15" rx="4" transform={`rotate(${i * 36} 50 50)`} />)}
      </svg>
    </span>
  );
}

export function Moon({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 100 100" className={cn("pointer-events-none absolute hidden overflow-visible night:block", className)}>
      <circle cx="50" cy="50" r="70" fill="#ffe9b0" opacity=".08" />
      <circle cx="50" cy="50" r="54" fill="#ffe9b0" opacity=".12" />
      <circle cx="50" cy="50" r="40" fill="#ffe9b0" />
      <g fill="#f3cf86"><circle cx="38" cy="40" r="8" /><circle cx="62" cy="58" r="10" /><circle cx="60" cy="32" r="4.500" /><circle cx="38" cy="66" r="5" /></g>
    </svg>
  );
}

/** Clouds for a wide sky. Scenery, so they have no outline. */
export function Clouds({ className }: { className?: string }) {
  return (
    <svg className={cn("pointer-events-none absolute fill-white night:fill-edge", className)} viewBox="0 -4 200 80" aria-hidden="true">
      <path d="M38 74A25 25 0 0 1 36 24.500A34 34 0 0 1 99 17A25 25 0 0 1 141 27A24 24 0 0 1 166 74z" />
    </svg>
  );
}

/** The two hills at the bottom of a sky. What you put in it stands between them. */
export function Hills({ className, children }: { className?: string; children?: ReactNode }) {
  const hill = (d: string, color: string) => <svg className={cn("absolute -bottom-px left-0 h-47 w-full", className)} viewBox="0 0 1200 190" preserveAspectRatio="none" aria-hidden="true"><path d={d} className={color} /></svg>;
  return (
    <>
      {hill("M0 70C180 10 380 26 600 64S1010 40 1200 84V190H0z", "fill-hill-1")}
      {children}
      {hill("M0 128C240 84 520 98 760 128S1080 142 1200 112V190H0z", "fill-hill-2")}
    </>
  );
}
