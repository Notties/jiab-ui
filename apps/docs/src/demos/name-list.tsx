"use client";
import { NameList } from "@jiab-ui/react";
import { useState } from "react";

export function Basic() {
  const [names, setNames] = useState<readonly string[]>(["Ploy", "Fern", "Boonma", "น้ำฝน"]);
  return <NameList label="Who is in?" max={40} value={names} onValueChange={setNames} />;
}
