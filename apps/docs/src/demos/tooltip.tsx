"use client";
import { Button, IconButton, MoonIcon, Tooltip } from "@jiab-ui/react";

export function Basic() {
  return (
    <Tooltip title="Sleep" text="Saves the game too">
      <IconButton label="Sleep" icon={<MoonIcon />} />
    </Tooltip>
  );
}

export function Sides() {
  return (
    <>
      <Tooltip title="On top" side="top"><Button variant="quiet" size="sm">Top</Button></Tooltip>
      <Tooltip title="On the right" side="right"><Button variant="quiet" size="sm">Right</Button></Tooltip>
      <Tooltip title="Below" side="bottom"><Button variant="quiet" size="sm">Bottom</Button></Tooltip>
      <Tooltip title="On the left" side="left"><Button variant="quiet" size="sm">Left</Button></Tooltip>
    </>
  );
}
