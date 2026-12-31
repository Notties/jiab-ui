"use client";
import { TextArea } from "@jiab-ui/react";

export function Basic() {
  return <TextArea label="What would make you smile?" max={140} hint="Whoever draws your name sees this." defaultValue="Socks with fruit on them. No mushrooms, please." />;
}

export function LabelInside() {
  return <TextArea labelInside label="A wish for Mali" placeholder="Long life, and many mangoes" max={140} rows={3} />;
}
