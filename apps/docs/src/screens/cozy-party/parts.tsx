import { ChevronLeftIcon, cn, GiftBox, IconButton } from "@jiab-ui/react";
import { CloudColorIcon, CrownColorIcon, FlowerColorIcon, HeartColorIcon, MangoColorIcon, PawColorIcon, StarColorIcon } from "@jiab-ui/react/icons";
import { useEffect, useRef, type ReactNode } from "react";
import type { Action, Box, Night, Sticker } from "./night";

export interface StepProps {
  night: Night;
  send: (action: Action) => void;
}

export const stickers: Record<Exclude<Sticker, "none">, ReactNode> = {
  heart: <HeartColorIcon />, star: <StarColorIcon />, flower: <FlowerColorIcon />, paw: <PawColorIcon />, cloud: <CloudColorIcon />, crown: <CrownColorIcon />, mango: <MangoColorIcon />,
};

export const Gift = ({ box, open, className }: { box: Box; open?: boolean; className?: string }) => (
  <GiftBox shape={box.shape} paper={box.paper} sticker={box.sticker === "none" ? undefined : stickers[box.sticker]} open={open} className={className} />
);

/** One phone screen: a column that fills the height, and scrolls when it has to. */
export const Page = ({ children, className }: { children: ReactNode; className?: string }) => (
  <div className={cn("relative flex min-h-0 flex-1 flex-col gap-3 overflow-x-hidden overflow-y-auto p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]", className)}>{children}</div>
);

export const Sheet = ({ children, className }: { children: ReactNode; className?: string }) => (
  <div className={cn("surface-panel grid raised grid-cols-1 gap-4 rounded-[1.625rem] p-4", className)}>{children}</div>
);

/** The heading takes the focus when a new screen comes, so a keyboard and a screen reader start at the top. */
export function Title({ children, className, still }: { children: string; className?: string; still?: boolean }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (!still) heading.current?.focus({ preventScroll: true });
  }, [still]);
  return <h2 ref={heading} tabIndex={-1} className={cn("text-title leading-tight font-bold text-balance outline-none", className)}>{children}</h2>;
}

export const Head = ({ title, onBack, end }: { title: string; onBack: () => void; end?: ReactNode }) => (
  <div className="flex flex-none items-center gap-3 text-white [--ring:#fff]">
    <IconButton size="sm" label="Back" icon={<ChevronLeftIcon />} onClick={onBack} />
    <Title className="flex-1">{title}</Title>
    {end}
  </div>
);
