"use client";
import { Button, CheckIcon, Tag } from "@jiab-ui/react";
import { CrownColorIcon } from "@jiab-ui/react/icons";
import { useState } from "react";

export function Kinds() {
  return (
    <>
      <Tag>Level 7</Tag>
      <Tag variant="common">Common</Tag>
      <Tag variant="special">Special</Tag>
      <Tag variant="rare">Rare</Tag>
      <Tag variant="go">Ready</Tag>
      <Tag variant="stop">New</Tag>
      <Tag variant="coin">24 coins</Tag>
    </>
  );
}

export function WithIcon() {
  return (
    <>
      <Tag variant="go" icon={<CheckIcon />}>Paid</Tag>
      <Tag variant="coin" icon={<CrownColorIcon />}>Winner</Tag>
    </>
  );
}

const all = ["Fruit", "Under 20 coins"];

export function Removable() {
  const [tags, setTags] = useState(all);
  return (
    <>
      {tags.map((t) => <Tag key={t} onRemove={() => setTags(tags.filter((x) => x !== t))}>{t}</Tag>)}
      {tags.length < all.length && <Button size="sm" variant="quiet" onClick={() => setTags(all)}>Bring them back</Button>}
    </>
  );
}
