"use client";
import { GiftBox, GiftPair, useToast } from "@jiab-ui/react";
import { Art } from "@/components/art";

const nak = { name: "Nak", art: <Art name="otter" />, color: "#f9bd85" };

const mali = { name: "Mali", art: <Art name="elephant" />, color: "#86c7ed" };

const pomelo = { name: "Pomelo", art: <Art name="kitty" />, color: "#86d2c1" };

export function Basic() {
  return (
    <>
      <GiftPair from={mali} to={pomelo} gift={<GiftBox paper="mint" />} />
      <GiftPair from={pomelo} to={nak} gift={<GiftBox paper="grape" shape="round" />} yours />
    </>
  );
}

export function BothSides() {
  const toast = useToast();
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(9rem,100%),1fr))] gap-2.5">
      <GiftPair title="You got" from={mali} to={{ ...nak, name: "You" }} gift={<GiftBox paper="rose" />} yours onClick={() => toast.show({ title: "“Have a sweet year!”", text: "From Mali" })} />
      <GiftPair title="You gave" from={{ ...nak, name: "You" }} to={pomelo} gift={<GiftBox paper="sunny" shape="wide" />} yours onClick={() => toast.show({ title: "“Stay warm.”", text: "To Pomelo" })} />
    </div>
  );
}
