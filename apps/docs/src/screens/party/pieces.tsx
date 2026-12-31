"use client";
import type { PartyEngine, Person } from "@jiab-ui/party-map";
import { CloseIcon, cn, IconButton } from "@jiab-ui/react";
import { useEffect, useId, useRef, type ReactNode } from "react";

/** A card over the map that does not stop the party. Escape closes it. */
export function Panel({ title, onClose, className, children }: { title: string; onClose: () => void; className?: string; children: ReactNode }) {
  const id = useId();
  const box = useRef<HTMLElement>(null);
  useEffect(() => box.current?.focus({ preventScroll: true }), []);
  return (
    <section
      ref={box}
      tabIndex={-1}
      aria-labelledby={id}
      className={cn("surface-panel pointer-events-auto absolute inset-x-2.5 bottom-[max(0.625rem,env(safe-area-inset-bottom))] mx-auto max-w-105 raised rounded-[1.625rem] p-3.5 outline-none moving:animate-pop", className)}
      onKeyDown={(e) => {
        if (e.key !== "Escape") return;
        e.stopPropagation();
        onClose();
      }}
    >
      <div className="mb-2 flex items-center justify-between gap-3 pl-1.5">
        <h2 id={id} className="text-label font-bold">{title}</h2>
        <IconButton label={`Close ${title}`} icon={<CloseIcon />} size="sm" sound="close" onClick={onClose} />
      </div>
      {children}
    </section>
  );
}

/** A friend's picture, copied from the map, so it costs nothing to show many. */
export function Face({ engine, who, className }: { engine: PartyEngine; who: Person; className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => { if (canvas.current) engine.drawFace(canvas.current, who); }, [engine, who]);
  return <canvas ref={canvas} width={96} height={112} aria-hidden="true" className={cn("h-13 w-auto flex-none", className)} />;
}

/** One choice out of a few short ones, in a row. */
export function Pills<T extends string>({ label, options, value, onValueChange }: { label: string; options: readonly { value: T; label: string }[]; value: T; onValueChange: (value: T) => void }) {
  const id = useId();
  return (
    <div role="radiogroup" aria-labelledby={id} className="grid gap-1.5">
      <span id={id} className="font-bold">{label}</span>
      <div className="flex gap-1.5">
        {options.map((o) => (
          <label key={o.value} className="relative grid min-h-11 flex-1 cursor-pointer place-items-center rounded-full bg-panel-deep px-2 text-center font-bold contrast-line has-checked:bg-ink has-checked:text-paper has-focus-visible:focus-ring">
            <input type="radio" name={id} value={o.value} checked={o.value === value} className="absolute inset-0 size-full cursor-pointer opacity-0" onChange={() => onValueChange(o.value)} />
            {o.label}
          </label>
        ))}
      </div>
    </div>
  );
}
