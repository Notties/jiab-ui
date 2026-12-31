"use client";
import { Banner, Button } from "@jiab-ui/react";
import { TruckColorIcon } from "@jiab-ui/react/icons";
import { useState } from "react";

export function Tones() {
  return (
    <>
      <Banner title="We are closed on 1 January">Orders from that day leave on 2 January.</Banner>
      <Banner tone="success" title="Your order is on its way" />
      <Banner tone="warning" title="Only 3 boxes left" />
      <Banner tone="danger" title="The payment did not go through">Check the card number, or pay on delivery.</Banner>
    </>
  );
}

export function WithAction() {
  return <Banner title="Your box leaves today" art={<TruckColorIcon />} action={<Button size="sm" variant="quiet">Follow it</Button>} />;
}

export function Closable() {
  const [open, setOpen] = useState(true);
  const [again, setAgain] = useState(false);
  const bringBack = () => {
    setAgain(true);
    setOpen(true);
  };
  if (!open) return <Button size="sm" variant="quiet" className="w-fit" onClick={bringBack}>Bring it back</Button>;
  return <Banner title="Free delivery until Sunday" announce={again} onClose={() => setOpen(false)} />;
}
