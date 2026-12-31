"use client";
import { Switch } from "@jiab-ui/react";
import { setLook, useLook, useSystemContrast, useSystemStill } from "./look";

export function ContrastSwitch({ className }: { className?: string }) {
  const { contrast } = useLook();
  const system = useSystemContrast();
  return <Switch label="More contrast" hint="Try it here, on this page." checked={contrast ? contrast === "more" : system} onCheckedChange={(on) => setLook({ contrast: on ? "more" : "normal" })} className={className} />;
}

export function MovementSwitch({ className }: { className?: string }) {
  const { motion } = useLook();
  const still = useSystemStill();
  return <Switch label="Movement" hint={still ? "Your device asks for less." : "Off, and everything stands still."} disabled={still} checked={motion && !still} onCheckedChange={(on) => setLook({ motion: on })} className={className} />;
}
