import type { ComponentProps, ReactNode } from "react";
import { cn } from "../lib/cn";

const shapes = {
  line: "h-4.5 w-full rounded-full",
  box: "h-32 w-full rounded-[1.375rem]",
  circle: "size-14 flex-none rounded-full",
} as const;

export interface SkeletonProps extends Omit<ComponentProps<"span">, "children"> {
  /** A line of text, a picture, or a face. Size it with a class. */
  shape?: keyof typeof shapes;
}

export interface SkeletonGroupProps {
  /** The one sentence that is read, such as "Loading Mali". */
  label?: string;
  className?: string;
  children: ReactNode;
}

/** The shape of something that is still loading. Give it the size of the real thing, so nothing jumps. */
export function Skeleton({ shape = "line", className, ...props }: SkeletonProps) {
  return <span aria-hidden="true" data-jiab="skeleton" className={cn("block bg-panel-deep moving:animate-shine moving:shimmer", shapes[shape], className)} {...props} />;
}

/** Put it around a group of skeletons, so screen readers hear one sentence instead of nothing. */
export function SkeletonGroup({ label = "Loading", className, children }: SkeletonGroupProps) {
  return (
    <div role="status" className={className}>
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}
