import Image from "next/image";
import type { CSSProperties } from "react";

const people = ["otter", "buffalo", "kitty", "duck", "gecko", "elephant", "chick", "egg-whole", "egg-top", "egg-bottom"] as const;
type Person = (typeof people)[number] | `${Exclude<(typeof people)[number], `egg-${string}`>}-blink`;
type Thing =
  | "banana" | "butterfly-pea" | "cake" | "chili" | "coconut" | "coin" | "cup" | "gift" | "gift-numbered" | "goldfish"
  | "headphones" | "jar" | "lantern" | "mango" | "mangosteen" | "phone" | "popper" | "seeds" | "slip" | "tablet";

/** Demo pictures from public/art. They belong to this site, the library itself has no artwork. */
export function Art({ name, className, style, eager }: { name: Person | Thing; className?: string; style?: CSSProperties; eager?: boolean }) {
  const person = (people as readonly string[]).includes(name.replace("-blink", ""));
  return <Image src={`/art/${name}.svg`} alt="" width={person ? 420 : 200} height={person ? 470 : 200} unoptimized loading={eager ? "eager" : "lazy"} draggable={false} className={className} style={style} />;
}
