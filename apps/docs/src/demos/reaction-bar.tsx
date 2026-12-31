"use client";
import { Button, ReactionBar } from "@jiab-ui/react";
import { ClapColorIcon, HeartColorIcon, PopcornColorIcon, SmileColorIcon } from "@jiab-ui/react/icons";
import { useState } from "react";

const cheers = [
  { value: "popcorn", label: "Popcorn", icon: <PopcornColorIcon /> },
  { value: "heart", label: "Heart", icon: <HeartColorIcon /> },
  { value: "clap", label: "Clap", icon: <ClapColorIcon /> },
  { value: "laugh", label: "Laugh", icon: <SmileColorIcon /> },
];

export function Basic() {
  const [count, setCount] = useState(0);
  return (
    <div className="grid justify-items-center gap-3 pt-16">
      <ReactionBar label="Send a cheer" reactions={cheers} onReact={() => setCount((n) => n + 1)} className="w-auto" />
      <p className="text-body text-ink-soft">{count === 1 ? "1 cheer sent" : `${count} cheers sent`}</p>
    </div>
  );
}

export function WithButton() {
  return (
    <div className="pt-16">
      <ReactionBar label="Send a cheer" reactions={cheers.slice(0, 3)}>
        <Button>Start</Button>
      </ReactionBar>
    </div>
  );
}
