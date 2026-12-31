"use client";
import { Tag, Ticket } from "@jiab-ui/react";
import { Art } from "@/components/art";

export function Basic() {
  return (
    <>
      <Ticket className="max-w-[390px]" art={<Art name="gift" />} label="Your gift" number="04" tag={<Tag variant="go">In</Tag>} />
      <Ticket className="max-w-[390px]" art={<Art name="cup" />} label="Lucky number" number="227" />
    </>
  );
}
