import { BinIcon, Button, Checkbox, CloseIcon, cn, CopyIcon, CursorPicture, IconButton, InfoIcon, MoonIcon, MoreIcon, PenIcon } from "@jiab-ui/react";
import { CheckColorIcon } from "@jiab-ui/react/icons";
import type { ReactNode } from "react";
import { Art } from "./art";

/**
 * Pictures of the things that only show up when you press something: what they look like once they are open.
 * Only for the small cards on the page of all components, where nothing can be pressed.
 */
export const opened: Record<string, () => ReactNode> = {
  dialog: () => (
    <Behind>
      <div className="surface-panel raised w-72 rounded-[1.625rem] p-4 pb-5 text-center">
        <b className="block text-title">Feed the goldfish?</b>
        <Art name="goldfish" className="mx-auto my-2 w-20" />
        <Button className="w-full">Feed it</Button>
      </div>
    </Behind>
  ),
  toast: () => (
    <div className="grid h-full content-center justify-items-center gap-3">
      <Note art={<Art name="banana" className="size-11" />} title="+2 bananas" text="Tucked in your bag" className="[--art:var(--jiab-common)]" />
      <Note art={<CheckColorIcon look="sticker" className="size-11" />} title="Game saved" text="See you tomorrow" className="[--art:var(--jiab-go)] [--lip:color-mix(in_oklab,var(--jiab-go),var(--jiab-on-tone)_38%)]" />
    </div>
  ),
  tooltip: () => (
    <div className="grid h-full content-center justify-items-center gap-4.5">
      <span className="surface-paper relative key rounded-[1.25rem] px-4 py-2 text-center text-note leading-tight font-semibold">
        <b className="block text-lead leading-snug">Sleep</b>
        <span className="block pb-0.5 text-ink-soft">Saves the game too</span>
        <Tail />
      </span>
      <IconButton label="Sleep" icon={<MoonIcon />} />
    </div>
  ),
  popover: () => (
    <div className="grid h-full content-center justify-items-center gap-5">
      <div className="relative w-64 key surface-paper rounded-[1.375rem] p-4 text-body">
        <b className="mb-1 block text-label">Why a budget?</b>
        So nobody has to guess what is enough.
        <Tail />
      </div>
      <IconButton label="About the budget" icon={<InfoIcon />} />
    </div>
  ),
  menu: () => (
    <div className="flex h-full items-start justify-center gap-3 pt-7">
      <IconButton label="More" icon={<MoreIcon />} />
      <div className="surface-paper raised w-52 rounded-[1.375rem] p-1.5 text-lead font-semibold [&_svg]:size-5.5">
        <p className="flex min-h-12 items-center gap-3 rounded-2xl bg-panel-soft px-3.5"><PenIcon /> Rename</p>
        <p className="flex min-h-12 items-center gap-3 px-3.5"><CopyIcon /> Copy</p>
        <p className="mt-1 flex min-h-12 items-center gap-3 border-t-3 border-panel-soft px-3.5 text-error"><BinIcon /> Remove</p>
      </div>
    </div>
  ),
  drawer: () => (
    <Behind className="justify-items-end p-2.5">
      <div className="surface-panel raised h-full w-64 rounded-[1.625rem] p-4">
        <div className="mb-3 flex items-center justify-between"><b className="text-title">Filter</b><IconButton size="sm" label="Close" icon={<CloseIcon />} /></div>
        <div className="grid gap-2.5"><Checkbox label="Mango" defaultChecked /><Checkbox label="Banana" /></div>
      </div>
    </Behind>
  ),
  cursor: () => (
    <div className="flex h-full flex-wrap content-center items-center justify-center gap-x-5 gap-y-3 px-6">
      {(["default", "pointer", "grab", "wait", "text", "help", "zoom-in", "nwse-resize"] as const).map((name) => <CursorPicture key={name} name={name} className="size-16" />)}
    </div>
  ),
  confetti: () => (
    <div className="relative grid h-full place-items-center overflow-hidden">
      <Art name="popper" className="w-24" />
      {Array.from({ length: 26 }, (_, i) => (
        <i
          key={i}
          className={cn("absolute", ["bg-coin", "bg-special", "bg-rare", "bg-common", "bg-go", "bg-main"][i % 6], i % 3 === 1 ? "size-3 rounded-full" : i % 3 === 2 ? "h-4 w-2 rounded-[3px]" : "size-3 rounded-[3px]")}
          style={{ left: `${(i * 61.8 + 4) % 97}%`, top: `${(i * 37) % 92}%`, rotate: `${i * 47}deg` }}
        />
      ))}
    </div>
  ),
};

/** The page behind something that asks for all your attention. */
const Behind = ({ className, children }: { className?: string; children: ReactNode }) => <div className={cn("grid h-full place-items-center bg-night/60", className)}>{children}</div>;

const Note = ({ art, title, text, className }: { art: ReactNode; title: string; text: string; className: string }) => (
  <div className={cn("surface-panel raised flex min-w-72 items-center gap-3 rounded-[1.625rem] p-2 pr-5", className)}>
    <span className="art-bands grid size-13 flex-none place-items-center rounded-2xl">{art}</span>
    <span><b className="block text-label">{title}</b><span className="block text-body leading-snug text-ink-soft">{text}</span></span>
  </div>
);

const Tail = () => <span className="absolute -bottom-2.5 left-1/2 size-4 -translate-x-1/2 rotate-45 rounded-br-md border-r-3 border-b-3 border-edge bg-paper shadow-[2px_2px_0_var(--jiab-lip)]" />;
