"use client";
import { useRef, useState, type ComponentProps, type CSSProperties, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { useSound } from "../lib/sound";
import { jump } from "../lib/use-jump";
import { IconButton } from "./icon-button";
import type { ButtonSize } from "./tone";

export interface Reaction {
  /** What you get back when it is pressed. */
  value: string;
  /** Its name, such as "Clap". Read out. */
  label: string;
  /** The picture, best as a color icon. */
  icon: ReactNode;
}

export interface ReactionBarProps extends Omit<ComponentProps<"div">, "role"> {
  /** What the row is for, such as "Send a cheer". Read out. */
  label: string;
  /** The cheers, three to five. */
  reactions: readonly Reaction[];
  /** Called on every press. People press many times in a row. */
  onReact?: (value: string) => void;
  /** 48, 56 or 68 px across. */
  size?: ButtonSize;
  /** A main button at the end, such as Start. */
  children?: ReactNode;
}

/** The picture ducks and throws a copy of itself up. */
const toss: Keyframe[] = [{ scale: "1.2 0.72", translate: "0 10%" }, { scale: "0.86 1.26", translate: "0 -14%", offset: 0.4 }];

/** Quick cheers for a crowd. Each press sends one up. */
export function ReactionBar({ label, reactions, onReact, size = "md", children, className, ...props }: ReactionBarProps) {
  const play = useSound();
  const count = useRef(0);
  const [flying, setFlying] = useState<{ key: number; value: string }[]>([]);
  return (
    <div data-jiab="reaction-bar" role="group" aria-label={label} className={cn("flex w-full items-center gap-2.5 forced-colors:border-0", className)} {...props}>
      {reactions.map(({ value, label: name, icon }, i) => (
        <span key={value} className="relative flex flex-none">
          <IconButton
            size={size}
            label={name}
            icon={icon}
            sound={false}
            onClick={(event) => {
              play("bubble", i * 2 + (count.current % 3));
              jump(event.currentTarget.querySelector("[data-picture]"), toss);
              // a few at a time are enough, also for somebody who does not stop
              setFlying((now) => [...now.slice(-11), { key: count.current++, value }]);
              onReact?.(value);
            }}
          />
          <span aria-hidden="true" className="pointer-events-none absolute inset-0 z-1 hidden place-items-center *:[grid-area:1/1] moving:grid">
            {flying.filter((f) => f.value === value).map(({ key }) => (
              <span
                key={key}
                className="animate-float color-icon:size-9 [&>svg]:size-7"
                style={{ "--drift": `${((key * 47) % 60) - 30}px`, "--turn": `${((key * 31) % 50) - 25}deg` } as CSSProperties}
                onAnimationEnd={() => setFlying((now) => now.filter((f) => f.key !== key))}
              >
                {icon}
              </span>
            ))}
          </span>
        </span>
      ))}
      {children && <div className="min-w-0 flex-1 *:w-full">{children}</div>}
    </div>
  );
}
