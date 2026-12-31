"use client";
import { Switch } from "@jiab-ui/react";
import { useState } from "react";

export function Basic() {
  const [on, setOn] = useState(true);
  return <Switch label="Keep names secret" hint={on ? "On" : "Off"} checked={on} onCheckedChange={setOn} />;
}
