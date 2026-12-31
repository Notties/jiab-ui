import { CloseIcon } from "../icons";
import { cn } from "../lib/cn";

/** The little round cross of a small remove button. It turns red and spins a quarter under the pointer. The button around it needs `group/x`. */
export const CloseMark = ({ className }: { className?: string }) => (
  <span
    className={cn(
      "grid size-7.5 place-items-center rounded-full bg-ink/10 group-hover/x:bg-stop group-hover/x:text-on-tone [&>svg]:size-4.5",
      "moving:gentle moving:group-hover/x:scale-112 moving:group-hover/x:rotate-90 moving:group-active/x:scale-80",
      className,
    )}
  >
    <CloseIcon />
  </span>
);
