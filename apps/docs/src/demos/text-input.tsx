"use client";
import { LockIcon, PasswordInput, PenIcon, PinIcon, TextInput, UserIcon } from "@jiab-ui/react";
import { useState } from "react";

export function Basic() {
  return <TextInput label="Party name" icon={<PenIcon />} defaultValue="New Year Gift Swap" hint="Friends see this on the invitation." autoComplete="off" />;
}

export function LabelInside() {
  return (
    <>
      <TextInput labelInside label="Your nickname" placeholder="What friends call you" autoComplete="off" />
      <TextInput labelInside label="Where" icon={<PinIcon />} defaultValue="บ้านน้ำฝน ริมน้ำ" hint="Friends see this on the invitation." autoComplete="off" />
    </>
  );
}

export function WithCounter() {
  const [name, setName] = useState("New Year Gift Swap");
  const over = name.length - 24;
  return (
    <TextInput
      label="Party name"
      max={24}
      value={name}
      onValueChange={setName}
      error={over > 0 && `Too long by ${over}.`}
      autoComplete="off"
    />
  );
}

export function WithError() {
  return <TextInput label="Your nickname" icon={<UserIcon />} defaultValue="Mali" error={'Mali is taken. Try "Mali B".'} autoComplete="off" />;
}

export function Password() {
  return <PasswordInput label="Password" icon={<LockIcon />} defaultValue="mango-sticky-rice" hint="At least 8 letters." autoComplete="new-password" />;
}

export function AtTheEnd() {
  return <TextInput label="Gift budget" inputMode="numeric" defaultValue="300" end={<span className="pr-2">baht</span>} autoComplete="off" />;
}

export function States() {
  return (
    <>
      <TextInput label="Where" optional icon={<PinIcon />} placeholder="Nak's place, by the river" autoComplete="off" />
      <TextInput label="Room code" defaultValue="NAK227" success="Found it: 6 friends inside." autoComplete="off" />
      <TextInput label="Host" defaultValue="Ready after you save" disabled />
    </>
  );
}
