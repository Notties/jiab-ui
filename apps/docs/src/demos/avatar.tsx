"use client";
import { Avatar, AvatarGroup } from "@jiab-ui/react";
import { Art } from "@/components/art";

export function Basic() {
  return (
    <>
      <Avatar color="#f9bd85"><Art name="otter" /></Avatar>
      <Avatar color="#86c7ed"><Art name="elephant" /></Avatar>
      <Avatar><Art name="duck" /></Avatar>
    </>
  );
}

export function Sizes() {
  return (
    <>
      <Avatar color="#86d2c1" className="size-10"><Art name="kitty" /></Avatar>
      <Avatar color="#86d2c1"><Art name="kitty" /></Avatar>
      <Avatar color="#86d2c1" className="size-24"><Art name="kitty" /></Avatar>
    </>
  );
}

const friends = [
  { name: "Nak", art: <Art name="otter" />, color: "#f9bd85" },
  { name: "Mali", art: <Art name="elephant" />, color: "#86c7ed" },
  { name: "Pomelo", art: <Art name="kitty" />, color: "#86d2c1" },
  { name: "Jaew", art: <Art name="duck" />, color: "#bdb1ee" },
  { name: "Tokto", art: <Art name="gecko" />, color: "#f8d179" },
];

export function Group() {
  return (
    <>
      <AvatarGroup people={friends} max={3} />
      <AvatarGroup people={friends} max={3} total={38}>38 of 100 are here</AvatarGroup>
    </>
  );
}
