"use client";
import { Avatar, IconButton, SoundIcon, TopBar } from "@jiab-ui/react";
import { Art } from "@/components/art";

export function Basic() {
  return (
    <TopBar
      title="New Year Party"
      text="Gift chain, 2 of 6"
      start={<Avatar color="#86c7ed" className="size-12.5"><Art name="elephant" /></Avatar>}
      end={<IconButton size="sm" label="Sound" icon={<SoundIcon />} />}
      className="max-w-[390px]"
    />
  );
}
