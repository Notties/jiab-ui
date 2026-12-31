"use client";
import { Button, NameRoller } from "@jiab-ui/react";
import { useState } from "react";

const names = ["Mali", "Tokto", "Jaew", "Boonma", "Taro", "น้ำฝน"];

export function Basic() {
  const [winner, setWinner] = useState<string | null>(null);
  const [rolling, setRolling] = useState(false);
  const roll = () => {
    // in a real draw the server picks, and everybody sees the same name
    setWinner(names[Math.floor(Math.random() * names.length)]!);
    setRolling(true);
  };
  return (
    <>
      <NameRoller className="max-w-[390px]" names={names} winner={winner} rolling={rolling} onDone={() => setRolling(false)} announce={(name) => `${name} wins`} />
      <Button className="w-fit" disabled={rolling} focusableWhenDisabled onClick={roll}>Draw a name</Button>
    </>
  );
}
