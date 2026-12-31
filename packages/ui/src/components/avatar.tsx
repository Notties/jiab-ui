import { type ComponentProps, type CSSProperties, type ReactNode } from "react";
import { cn } from "../lib/cn";

export interface AvatarProps extends Omit<ComponentProps<"span">, "color"> {
  /** Background of the circle. Any CSS color. */
  color?: string;
  /** The picture. Decorative: the name belongs next to it. */
  children: ReactNode;
}

/** A friend in a circle. Size it with a class such as `size-20`. */
export function Avatar({ color = "var(--jiab-common)", className, style, children, ...props }: AvatarProps) {
  return (
    <span
      data-jiab="avatar"
      className={cn(
        "relative block size-14 flex-none overflow-hidden rounded-full border-3 border-edge bg-(--face) [&>img]:-ml-[6%] [&>img]:w-[112%] [&>img]:max-w-none",
        // they come a little closer when you point at them
        "moving:*:gentle moving:hover:*:scale-114 moving:hover:*:-rotate-6",
        className,
      )}
      style={{ "--face": color, ...style } as CSSProperties}
      {...props}
    >
      {children}
    </span>
  );
}

export interface AvatarGroupProps extends Omit<ComponentProps<"div">, "children"> {
  /** Who is in it. Their names are read out. */
  people: readonly { name: string; art: ReactNode; color?: string }[];
  /** How many faces to show. */
  max?: number;
  /** How many there are, when `people` is only the first few of them. */
  total?: number;
  /** Words next to the faces, such as "38 of 100 are here". Read instead of the names. */
  children?: ReactNode;
}

/** A few faces that overlap, and how many more there are. Point at them and they stand up, one after the other. */
export function AvatarGroup({ people, max = 4, total = people.length, children, className, ...props }: AvatarGroupProps) {
  const shown = people.slice(0, max);
  const more = total - shown.length;
  const names = shown.map((p) => p.name).join(", ") + (more > 0 ? `, +${more}` : "");
  const stand = (i: number) => ({
    className: "moving:gentle moving:group-hover/faces:-translate-y-1.25 moving:group-hover/faces:delay-(--turn)",
    style: { "--turn": `${i * 45}ms` } as CSSProperties,
  });
  return (
    <div data-jiab="avatar-group" className={cn("group/faces flex items-center gap-2.5 text-lead leading-tight font-bold forced-colors:border-0", className)} {...props}>
      <span role={children ? undefined : "img"} aria-label={children ? undefined : names} aria-hidden={children ? true : undefined} className="flex flex-none -space-x-3">
        {shown.map((p, i) => <span key={p.name} {...stand(i)}><Avatar color={p.color} className="size-11">{p.art}</Avatar></span>)}
        {more > 0 && !children && <span {...stand(shown.length)}><span className="relative grid h-11 min-w-11 place-items-center rounded-full border-3 border-edge bg-panel-soft px-1.5 text-note font-bold text-ink">+{more}</span></span>}
      </span>
      {children && <span className="min-w-0">{children}</span>}
    </div>
  );
}
