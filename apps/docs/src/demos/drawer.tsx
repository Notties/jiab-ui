"use client";
import { Button, Checkbox, Drawer, DrawerClose } from "@jiab-ui/react";
import { useState } from "react";

const fruits = ["Mango", "Banana", "Coconut", "Mangosteen"];

export function Basic() {
  const [picked, setPicked] = useState(["Mango"]);
  return (
    <Drawer
      trigger={<Button sound={false}>Filter</Button>}
      title="Filter"
      text="Show only what you like."
      actions={
        <>
          <DrawerClose variant="primary">Show {picked.length || "all"}</DrawerClose>
          <Button variant="quiet" onClick={() => setPicked([])}>Clear</Button>
        </>
      }
    >
      <div className="grid gap-3">
        {fruits.map((f) => <Checkbox key={f} label={f} checked={picked.includes(f)} onCheckedChange={(on) => setPicked(on ? [...picked, f] : picked.filter((x) => x !== f))} />)}
      </div>
    </Drawer>
  );
}

export function Sides() {
  return (
    <>
      <Drawer side="left" trigger={<Button variant="quiet" sound={false}>Left</Button>} title="On the left">Good for a menu.</Drawer>
      <Drawer side="right" trigger={<Button variant="quiet" sound={false}>Right</Button>} title="On the right">Good for a basket or filters.</Drawer>
      <Drawer side="bottom" trigger={<Button variant="quiet" sound={false}>Bottom</Button>} title="At the bottom">Good on phones. Swipe it down to close it.</Drawer>
    </>
  );
}
