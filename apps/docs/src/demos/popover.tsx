"use client";
import { Button, IconButton, InfoIcon, Popover, PopoverClose, Slider, TextInput } from "@jiab-ui/react";
import { useState } from "react";

export function Basic() {
  return (
    <Popover trigger={<IconButton label="About the budget" icon={<InfoIcon />} sound={false} />} title="Why a budget?">
      <p>So nobody has to guess. A gift for 300 baht is just as nice as one for 3,000.</p>
    </Popover>
  );
}

export function WithForm() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("Camp Mango");
  const [draft, setDraft] = useState(name);
  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setDraft(name);
        setOpen(next);
      }}
      trigger={<Button variant="quiet" sound={false}>{name}</Button>}
      title="Name of the room"
    >
      <form
        className="grid gap-3.5"
        onSubmit={(event) => {
          event.preventDefault();
          setName(draft.trim() || name);
          setOpen(false);
        }}
      >
        <TextInput label="New name" value={draft} onValueChange={setDraft} />
        <div className="grid grid-cols-2 gap-3">
          <PopoverClose type="button">Cancel</PopoverClose>
          <Button size="sm" type="submit">Save</Button>
        </div>
      </form>
    </Popover>
  );
}

export function Sides() {
  const [people, setPeople] = useState(12);
  return (
    <>
      <Popover side="top" titleHidden title="On top" trigger={<Button variant="quiet" sound={false}>Top</Button>}>It opens above the button.</Popover>
      <Popover side="right" titleHidden title="On the right" trigger={<Button variant="quiet" sound={false}>Right</Button>}>And here next to it, when there is room.</Popover>
      <Popover side="bottom" title="How many people?" trigger={<Button variant="quiet" sound={false}>{people} people</Button>}>
        <Slider label="People" min={2} max={40} value={people} onValueChange={setPeople} />
      </Popover>
    </>
  );
}
