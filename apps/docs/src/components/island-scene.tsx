import { cn } from "@jiab-ui/react";
import { Art } from "./art";
import { Alive, type FriendName } from "./friend";
import { Clouds, Moon, NightSky } from "./hills";

const tree = (x: number, y: number, r: number) => (
  <g key={x}>
    <path d={`M${x - r * 0.16} ${y}V${y - r * 1.2}H${x + r * 0.16}V${y}z`} className="fill-lip night:fill-outline" />
    <circle cx={x} cy={y - r * 1.75} r={r} className="fill-[oklch(from_var(--jiab-hill-4)_calc(l-0.17)_calc(c+0.015)_calc(h+8))] night:fill-[oklch(from_var(--jiab-hill-4)_calc(l+0.09)_calc(c+0.015)_h)]" />
    <circle cx={x - r * 0.22} cy={y - r * 1.95} r={r * 0.62} className="fill-[oklch(from_var(--jiab-hill-4)_calc(l-0.11)_calc(c+0.015)_calc(h+4))] night:fill-[oklch(from_var(--jiab-hill-4)_calc(l+0.15)_calc(c+0.015)_h)]" />
  </g>
);

/** Sea, waves and land are pictures of their own, so the waves can sway without drawing the rest again. */
const land = { className: "absolute inset-x-0 bottom-0 h-[78%] w-full", viewBox: "0 0 360 220", preserveAspectRatio: "xMidYMax slice" };

/** They hop one after the other, as if they cannot wait. */
const Dancer = ({ name, beat, className }: { name: FriendName; beat: number; className: string }) => (
  <span className={cn("block origin-bottom moving:animate-eager", className)} style={{ animationDelay: `${beat * 0.35}s` }}><Alive name={name} beat={beat} /></span>
);

/** Friends around the big present, on an island in the sea. Land, trees and water are scenery, so they have no outline. */
export function IslandScene({ className }: { className?: string }) {
  return (
    <span aria-hidden="true" className={cn("surface-sky relative block overflow-hidden", className)}>
      <NightSky />
      <Moon className="top-6 left-[46%] w-9" />
      <Clouds className="top-5 left-[9%] w-20 opacity-75" />
      <Clouds className="top-12 right-[8%] w-14 opacity-60" />
      <svg {...land}><path d="M-200 96H560V220H-200z" className="fill-rare night:fill-[oklch(from_var(--jiab-rare)_0.4_0.085_h)]" /></svg>
      <span className="absolute inset-0 moving:animate-sway">
        <svg {...land}>
          <path d="M-10 122Q8 114 26 122T62 122M286 112Q304 104 322 112T358 112M-4 196Q14 188 32 196T68 196M300 200Q318 192 336 200T372 200" className="fill-none stroke-white/55 night:stroke-white/20" strokeWidth="5" strokeLinecap="round" />
        </svg>
      </span>
      <svg {...land}>
        <ellipse cx="180" cy="152" rx="150" ry="54" className="fill-panel-soft night:fill-[oklch(from_var(--jiab-coin)_0.6_0.06_h)]" />
        <ellipse cx="180" cy="144" rx="136" ry="46" className="fill-hill-1" />
        {tree(82, 128, 21)}
        {tree(282, 126, 24)}
      </svg>
      <span className="absolute inset-x-0 bottom-[17%] flex items-end justify-center">
        <Dancer name="otter" beat={0} className="w-[17%]" /><Dancer name="duck" beat={1} className="-mx-1.5 mb-3 w-[15%]" />
        <Art name="gift-numbered" className="z-1 -mx-1 w-[25%] origin-bottom moving:animate-wiggle" />
        <Dancer name="elephant" beat={2} className="-mx-1.5 mb-3 w-[15%]" /><Dancer name="gecko" beat={3} className="w-[17%]" />
      </span>
    </span>
  );
}
