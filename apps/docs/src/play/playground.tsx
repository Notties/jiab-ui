"use client";
import {
  Avatar, BagIcon, Banner, Button, Card, CardArt, CardNumber, CardText, CardTitle, CheckIcon, Cursor, GearIcon, GiftBox, HeartIcon, IconButton, Label, Loader, MoonIcon, MuteIcon, PenIcon, PlusIcon, Progress, Slider, SoundIcon, StarIcon, Switch, Tag, TextInput, Ticket, UndoIcon, UserIcon, WishCard, cn, useSound,
} from "@jiab-ui/react";
import { BellColorIcon, CrownColorIcon, GiftColorIcon, HeartColorIcon, KittyColorIcon, StarColorIcon } from "@jiab-ui/react/icons";
import { lazy, useId, useState, type ComponentType } from "react";
import { Art } from "@/components/art";
import { Code } from "@/components/code";
import { Wait } from "@/components/wait";
import { importLine } from "@/docs/snippet";
import { draw, namesIn, write } from "./parts";
import { plays, startOf, type Control, type Values } from "./plays";

const icons = { BellColorIcon, CrownColorIcon, GiftColorIcon, HeartColorIcon, KittyColorIcon, StarColorIcon };
/** These open something, which takes a lot of code. Only their own pages load it. */
const popups = {
  DatePicker: lazy(() => import("./popups").then((all) => ({ default: all.DatePicker }))),
  Select: lazy(() => import("./popups").then((all) => ({ default: all.Select }))),
  Tooltip: lazy(() => import("./popups").then((all) => ({ default: all.Tooltip }))),
};
export const kit = {
  Art, Avatar, BagIcon, Banner, Button, Card, CardArt, CardNumber, CardText, CardTitle, CheckIcon, Cursor, GearIcon, GiftBox, HeartIcon, IconButton, Loader, MoonIcon, MuteIcon, PenIcon, PlusIcon, Progress, Slider, SoundIcon, StarIcon, Tag, TextInput, Ticket, UserIcon, WishCard, ...popups, ...icons,
} as unknown as Record<string, ComponentType<never>>;

/** The example with its imports, ready to paste. */
export function playCode(slug: string, values: Values) {
  const made = plays[slug]!.make(values);
  const names = namesIn(made);
  const from = [
    [names.filter((name) => !(name in icons)), "@jiab-ui/react"],
    [names.filter((name) => name in icons), "@jiab-ui/react/icons"],
  ] as const;
  return `${from.filter(([list]) => list.length).map(([list, path]) => importLine([...list].sort(), path)).join("\n")}\n\n${write(made)}`;
}

/** Try a component: change it on one side, see it on the other, and take the code home. */
export function Playground({ slug }: { slug: string }) {
  const play = plays[slug]!;
  const [values, setValues] = useState(() => startOf(play));
  const start = startOf(play);
  const changed = Object.entries(values).some(([name, value]) => start[name] !== value);
  return (
    <div className="min-w-0 rounded-[1.75rem] border-3 border-panel-soft bg-panel p-1.5 text-ink">
      <div className="grid grid-cols-1 gap-1.5 lg:grid-cols-[minmax(0,1fr)_minmax(0,20rem)]">
        <div className={cn(// on a phone it stays in view while you go through the settings under it
          "grid grid-cols-1 content-center rounded-[1.375rem] px-4 py-8 max-lg:sticky max-lg:top-17 max-lg:z-2 max-lg:bg-panel sm:px-8 lg:min-h-64 lg:py-10", !play.wide && "justify-items-center")}><Wait>{draw(play.make(values), kit)}</Wait></div>
        <div role="group" aria-label="What you can change" className="grid content-start gap-4 rounded-[1.375rem] bg-paper p-4 max-lg:sm:grid-cols-2">
          {play.controls.map((control) => <Setting key={control.name} control={control} values={values} onChange={(value) => setValues({ ...values, [control.name]: value })} />)}
          <Button size="sm" variant="quiet" icon={<UndoIcon />} disabled={!changed} className="justify-self-start" onClick={() => setValues(start)}>Start over</Button>
        </div>
      </div>
      <Code code={playCode(slug, values)} className="mt-1.5" />
    </div>
  );
}

function Setting({ control, values, onChange }: { control: Control; values: Values; onChange: (value: string | boolean | number) => void }) {
  const { kind, label, name } = control;
  if (kind === "text") return <TextInput label={label} value={String(values[name])} onValueChange={onChange} autoComplete="off" />;
  if (kind === "number") return <Slider label={label} min={control.min} max={control.max} step={control.step} value={Number(values[name])} onValueChange={onChange} />;
  if (kind === "choice") return <Chips label={label} options={control.options} value={String(values[name])} onChange={onChange} />;
  const off = control.when && !control.when(values);
  return <Switch label={label} checked={!off && values[name] === true} disabled={off} onCheckedChange={onChange} />;
}

/** Short words side by side, one of them picked. */
function Chips({ label, options, value, onChange }: { label: string; options: Extract<Control, { kind: "choice" }>["options"]; value: string; onChange: (value: string) => void }) {
  const id = useId();
  const sound = useSound();
  return (
    <div role="radiogroup" aria-labelledby={id} className="grid grid-cols-1 content-start gap-1.5">
      <Label as="span" id={id}>{label}</Label>
      <div className="flex flex-wrap gap-1.5">
        {options.map((option, i) => {
          const [to, words] = typeof option === "string" ? [option, option] : option;
          return (
            <label key={to} className="relative grid min-h-11 cursor-pointer place-items-center rounded-full border-3 border-transparent bg-panel-soft px-3.5 text-body font-semibold hover:bg-panel-deep has-checked:picked has-focus-visible:focus-ring contrast-line moving:transition-[background-color,border-color,box-shadow] moving:duration-200">
              <input
                type="radio"
                name={id}
                className="absolute inset-0 cursor-pointer opacity-0"
                checked={to === value}
                onChange={() => {
                  sound("pick", i);
                  onChange(to);
                }}
              />
              {words}
            </label>
          );
        })}
      </div>
    </div>
  );
}
