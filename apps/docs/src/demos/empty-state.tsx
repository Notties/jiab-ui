"use client";
import { Button, EmptyState } from "@jiab-ui/react";
import { Art } from "@/components/art";

export function Basic() {
  return (
    <EmptyState art={<Art name="kitty" className="w-auto" />} title="Your basket is empty" actions={<Button>See the fruit</Button>}>
      The mangoes came in this morning.
    </EmptyState>
  );
}
