"use client";
import { Button, Cursor, cursorGroups, CursorPicture, TextInput } from "@jiab-ui/react";

const groupNames = { everyday: "Every day", waiting: "Waiting", dragging: "Dragging", exact: "Exact", resizing: "Resizing" };
const groups = Object.entries(cursorGroups).map(([key, names]) => ({ title: groupNames[key as keyof typeof cursorGroups], names }));

export function Basic() {
  return (
    <Cursor>
      <div className="grid w-full max-w-md gap-4 rounded-3xl bg-panel-soft p-6">
        <TextInput label="Party name" placeholder="Click to type" />
        <div className="flex flex-wrap gap-3">
          <Button>Press me</Button>
          <Button disabled>Not yet</Button>
        </div>
      </div>
    </Cursor>
  );
}

export function Kinds() {
  return (
    <Cursor>
      <div className="grid w-full gap-6">
        {groups.map(({ title, names }) => (
          <section key={title}>
            <h4 className="mb-2.5 text-label font-bold">{title}</h4>
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(7.25rem,1fr))] gap-2.5">
              {names.map((name) => (
                <li key={name} className={`cursor-${name} grid justify-items-center gap-1.5 rounded-2xl border-3 border-panel-soft bg-paper px-1 pt-3 pb-2.5 hover:bg-panel-soft moving:gentle`}>
                  <CursorPicture name={name} className="size-12" />
                  <code className="text-center text-[0.8125rem] font-semibold whitespace-nowrap">{name}</code>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </Cursor>
  );
}

export function Tones() {
  return (
    <div className="grid w-full gap-3 sm:grid-cols-3">
      {(["main", "pink", "green", "blue", "orange", "cream"] as const).map((tone) => (
        <Cursor key={tone} tone={tone}>
          <div className="flex cursor-grab items-center justify-center gap-3 rounded-3xl bg-panel-soft py-5 active:cursor-grabbing">
            <CursorPicture name="default" tone={tone} className="size-10" />
            <CursorPicture name="pointer" tone={tone} className="size-10" />
            <CursorPicture name="grab" tone={tone} className="size-10" />
          </div>
        </Cursor>
      ))}
    </div>
  );
}

export function Sparks() {
  return (
    <Cursor sparks tone="pink">
      <div className="grid h-44 w-full cursor-pointer place-items-center rounded-3xl bg-panel-soft text-label font-bold select-none">Press anywhere in here</div>
    </Cursor>
  );
}
