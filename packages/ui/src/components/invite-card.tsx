"use client";
import { useEffect, useState, type ComponentProps, type ReactNode } from "react";
import { CheckIcon, CopyIcon } from "../icons";
import { cn } from "../lib/cn";
import { swell, turn, useJump } from "../lib/use-jump";
import { useSound } from "../lib/sound";
import { Button } from "./button";
import { QrCode } from "./qr-code";

const defaultLabels = {
  copy: "Copy invite",
  copied: "Copied",
  failed: "Could not copy",
  scan: "Scan to join",
};

export interface InviteCardProps extends Omit<ComponentProps<"div">, "children"> {
  /** The link people open. It is in the QR code, and it is what gets copied. */
  link: string;
  /** What the code is for, such as "Room code". */
  label: ReactNode;
  /** The code people type by hand, such as "LEAF-94". */
  code: string;
  /** Text to copy instead of the link alone, such as a whole invitation. */
  message?: string;
  /** Every word it shows or says, to translate it. */
  labels?: Partial<typeof defaultLabels>;
}

/** Three ways into a room on one ticket: scan it, type it, or send it. */
export function InviteCard({ link, label, code, message = link, labels, className, ...props }: InviteCardProps) {
  const words = { ...defaultLabels, ...labels };
  const play = useSound();
  const [state, setState] = useState<"copy" | "copied" | "failed">("copy");
  const sign = useJump<HTMLSpanElement>(state, swell);
  const answer = useJump<HTMLSpanElement>(state, turn);
  useEffect(() => {
    if (state === "copy") return;
    const timer = setTimeout(() => setState("copy"), 2500);
    return () => clearTimeout(timer);
  }, [state]);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      play("copy");
      setState("copied");
    } catch {
      play("no");
      setState("failed");
    }
  };
  return (
    <div data-jiab="invite-card" className={cn("@container w-full rounded-[1.375rem] text-ink lifted [--ring:var(--jiab-accent)]", className)} {...props}>
      {/* the same paper as Ticket, with the bites where the dotted line is */}
      <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-center rounded-[1.375rem] bg-bright p-0.75 @min-[19rem]:notched [--notch:calc(40%+2px)] @max-[19rem]:grid-cols-1">
        <QrCode value={link} label={words.scan} className="m-1.5 mr-0 w-auto @max-[19rem]:mx-auto @max-[19rem]:w-44" />
        <div className="my-3 grid min-w-0 content-center justify-items-start gap-1 self-stretch border-l-3 border-dotted border-lip py-1 pr-3 pl-3.5 @max-[19rem]:mx-3 @max-[19rem]:mt-0 @max-[19rem]:justify-items-center @max-[19rem]:border-t-3 @max-[19rem]:border-l-0 @max-[19rem]:p-3">
          <span className="text-note text-ink-soft">{label}</span>
          <b className="mb-1.5 max-w-full text-[clamp(1.25rem,9cqw,2.125rem)] leading-none font-bold tracking-wide wrap-anywhere">{code}</b>
          <Button
            variant={state === "copied" ? "confirm" : state === "failed" ? "danger" : "quiet"}
            size="sm"
            sound={false}
            className="max-w-full gap-1.5 px-3 whitespace-nowrap"
            icon={<span ref={sign} data-picture="" className="grid place-items-center">{state === "copied" ? <CheckIcon /> : <CopyIcon />}</span>}
            onClick={copy}
          >
            <span ref={answer} aria-live="polite">{words[state]}</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
