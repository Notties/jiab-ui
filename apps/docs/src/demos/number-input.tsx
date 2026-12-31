"use client";
import { NumberInput } from "@jiab-ui/react";
import { useState } from "react";

export function Basic() {
  const [friends, setFriends] = useState(24);
  return <NumberInput label="How many are coming?" min={2} max={100} value={friends} onValueChange={setFriends} hint="From 2 to 100." />;
}

export function WithMoney() {
  return (
    <NumberInput
      label="Gift budget"
      min={0}
      max={5000}
      step={50}
      defaultValue={300}
      locale="th-TH"
      format={{ style: "currency", currency: "THB", maximumFractionDigits: 0 }}
      lessLabel="50 baht less"
      moreLabel="50 baht more"
    />
  );
}
