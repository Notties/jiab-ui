"use client";
import { WishCard } from "@jiab-ui/react";
import { CampfireColorIcon, HeartColorIcon, StarColorIcon } from "@jiab-ui/react/icons";

export function Basic() {
  return <WishCard from="Mali" sticker={<HeartColorIcon look="sticker" />}>Have a sweet year!</WishCard>;
}

export function Snacks() {
  return (
    <>
      <WishCard look="popcorn" from="Tokto" sticker={<StarColorIcon look="sticker" />}>May every day pop.</WishCard>
      <WishCard look="marshmallow" from="น้ำฝน" sticker={<CampfireColorIcon look="sticker" />}>ขอให้ปีนี้อบอุ่นและมีแต่เรื่องดี ๆ นะ</WishCard>
    </>
  );
}
