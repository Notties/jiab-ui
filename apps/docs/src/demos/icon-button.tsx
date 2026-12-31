"use client";
import { BagIcon, CloseIcon, GearIcon, HeartIcon, HeartOutlineIcon, IconButton, PlusIcon } from "@jiab-ui/react";
import { MailColorIcon } from "@jiab-ui/react/icons";
import { useState } from "react";

export function Kinds() {
  return (
    <>
      <IconButton label="Close" icon={<CloseIcon />} />
      <IconButton label="Bag" icon={<BagIcon />} variant="primary" />
      <IconButton label="Add" icon={<PlusIcon />} variant="coin" />
      <IconButton label="Remove" icon={<CloseIcon />} variant="danger" />
      <IconButton label="Settings" icon={<GearIcon />} disabled />
    </>
  );
}

export function Sizes() {
  return (
    <>
      <IconButton size="sm" label="Settings, small" icon={<GearIcon />} />
      <IconButton label="Settings, medium" icon={<GearIcon />} />
      <IconButton size="lg" label="Settings, large" icon={<GearIcon />} />
    </>
  );
}

export function OnAndOff() {
  const [love, setLove] = useState(true);
  return <IconButton label="Favorite" pressed={love} icon={love ? <HeartIcon /> : <HeartOutlineIcon />} onClick={() => setLove(!love)} />;
}

export function WithCount() {
  return (
    <>
      <IconButton label="Bag" count={3} icon={<BagIcon />} />
      <IconButton label="Messages" count={120} icon={<MailColorIcon />} />
    </>
  );
}
