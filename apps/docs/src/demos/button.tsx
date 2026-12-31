"use client";
import { Button, ButtonLink, HeartIcon, PlusIcon } from "@jiab-ui/react";
import { useState } from "react";
import { Art } from "@/components/art";
import { DemoLink } from "@/components/demo-link";

export function Kinds() {
  return (
    <>
      <Button>Primary</Button>
      <Button variant="coin">Coins</Button>
      <Button variant="confirm">Confirm</Button>
      <Button variant="quiet">Quiet</Button>
      <Button variant="ink">Dark</Button>
      <Button variant="danger">Danger</Button>
      <Button variant="link">Link</Button>
    </>
  );
}

export function Sizes() {
  return (
    <>
      <Button size="sm">Small</Button>
      <Button>Medium</Button>
      <Button size="lg">Large</Button>
    </>
  );
}

export function WithIcon() {
  return (
    <>
      <Button icon={<PlusIcon />}>Add a friend</Button>
      <Button variant="quiet" icon={<HeartIcon />}>Save</Button>
      <Button variant="coin" sound="coin" icon={<Art name="coin" className="-ml-2 size-7" />}>Sell 24</Button>
    </>
  );
}

export function Loading() {
  const [saving, setSaving] = useState(false);
  const save = () => {
    setSaving(true);
    setTimeout(() => setSaving(false), 1800);
  };
  return <Button loading={saving} onClick={save}>Save the party</Button>;
}

export function Disabled() {
  return (
    <>
      <Button disabled>Plant it</Button>
      <Button disabled focusableWhenDisabled aria-describedby="lantern-why">Buy lantern</Button>
      <span id="lantern-why">You need 11 more coins.</span>
    </>
  );
}

export function AsLink() {
  return (
    <>
      <ButtonLink render={<DemoLink href="/shop" />}>Go to the shop</ButtonLink>
      <ButtonLink variant="quiet" render={<DemoLink href="/help" />}>Help</ButtonLink>
    </>
  );
}
