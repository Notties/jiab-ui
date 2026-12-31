"use client";
import { Button, useToast } from "@jiab-ui/react";
import { CoinColorIcon } from "@jiab-ui/react/icons";
import { useState } from "react";
import { Art } from "@/components/art";

export function Kinds() {
  const toast = useToast();
  return (
    <>
      <Button variant="quiet" onClick={() => toast.show({ title: "+2 bananas", text: "Tucked in your bag", art: <Art name="banana" /> })}>Plain</Button>
      <Button variant="quiet" onClick={() => toast.show({ title: "Game saved", text: "See you tomorrow", tone: "success" })}>Success</Button>
      <Button variant="quiet" onClick={() => toast.show({ title: "Bag is full", text: "Sell or drop something", tone: "danger" })}>Danger</Button>
    </>
  );
}

export function WithUndo() {
  const toast = useToast();
  const [chilis, setChilis] = useState(12);
  const sell = () => {
    setChilis(0);
    toast.show({ title: `Sold ${chilis} chilis`, text: `+${chilis * 6} coins`, art: <CoinColorIcon look="sticker" />, action: { label: "Undo", onClick: () => setChilis(chilis) }, seconds: 8 });
  };
  return <Button variant="danger" sound="coin" disabled={!chilis} onClick={sell}>{chilis ? `Sell ${chilis} chilis` : "Sold"}</Button>;
}
