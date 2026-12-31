"use client";
import { Button, Card, CardArt, CardButton, CardNumber, CardText, CardTitle } from "@jiab-ui/react";
import { useState } from "react";
import { Art } from "@/components/art";

export function Basic() {
  return (
    <Card className="w-60">
      <CardArt color="coin"><Art name="mango" /></CardArt>
      <CardTitle>Mango</CardTitle>
      <CardText className="mb-3.5">Picked this morning.</CardText>
      <Button size="sm" className="mx-auto">Add to bag</Button>
    </Card>
  );
}

export function Patterns() {
  return (
    <>
      <Card className="w-44">
        <CardArt color="coin" pattern="rays"><Art name="goldfish" /></CardArt>
        <CardTitle>Goldfish</CardTitle>
        <CardText>The big prize.</CardText>
      </Card>
      <Card className="w-44">
        <CardArt color="rare" pattern="waves"><Art name="coconut" /></CardArt>
        <CardTitle>Coconut</CardTitle>
        <CardText>For the beach.</CardText>
      </Card>
      <Card className="w-44">
        <CardArt color="special" pattern="dots"><Art name="gift" /></CardArt>
        <CardTitle>Surprise</CardTitle>
        <CardText>Nobody knows yet.</CardText>
      </Card>
    </>
  );
}

export function WithNumber() {
  return (
    <Card className="w-60">
      <CardNumber label="Level 7">7</CardNumber>
      <CardArt color="rare"><Art name="goldfish" /></CardArt>
      <CardTitle>Goldfish</CardTitle>
      <CardText>Always hungry.</CardText>
    </Card>
  );
}

export function Pile() {
  return (
    <Card pile className="w-60">
      <CardArt color="special"><Art name="mangosteen" /></CardArt>
      <CardTitle>Mangosteen</CardTitle>
      <CardText>There are more underneath.</CardText>
    </Card>
  );
}

export function Pickable() {
  const [picked, setPicked] = useState(true);
  return (
    <CardButton picked={picked} onPickedChange={setPicked} className="w-60">
      <CardArt><Art name="coconut" /></CardArt>
      <CardTitle as="span">Coconut</CardTitle>
      <CardText as="span">Fills 20 energy.</CardText>
    </CardButton>
  );
}
