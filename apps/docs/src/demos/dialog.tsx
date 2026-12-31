"use client";
import { Button, Dialog, DialogClose, useToast } from "@jiab-ui/react";
import { useState } from "react";
import { Art } from "@/components/art";

export function Basic() {
  const toast = useToast();
  return (
    <Dialog
      trigger={<Button sound={false}>Feed the goldfish</Button>}
      title="Feed the goldfish?"
      art={<Art name="goldfish" className="w-28" />}
      actions={
        <>
          <DialogClose variant="primary" onClick={() => toast.show({ title: "Yum!" })}>Feed it</DialogClose>
          <DialogClose>Not now</DialogClose>
        </>
      }
    >
      One pinch is plenty. It always asks for more.
    </Dialog>
  );
}

export function Controlled() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="danger" sound={false} onClick={() => setOpen(true)}>End the party</Button>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="End the party for everybody?"
        actions={
          <>
            <DialogClose variant="primary">Keep it going</DialogClose>
            <DialogClose variant="danger">End it</DialogClose>
          </>
        }
      >
        Six friends are still inside. This cannot be undone.
      </Dialog>
    </>
  );
}
