"use client";
import { IconButton, MoonIcon, SunIcon, useSound } from "@jiab-ui/react";
import { lazy, Suspense, useState } from "react";
import { switchLights, useLook } from "./look";
import { useSoon } from "./soon";

export const dot = "size-6 flex-none rounded-full border-2 border-ink bg-[linear-gradient(115deg,var(--jiab-panel)_50%,var(--jiab-main)_50.5%)]";

/** The sun by night and the moon by day: it shows what you get. */
export function LightButton() {
  const night = useLook().mode === "night";
  return <IconButton size="sm" label={night ? "Turn the lights on" : "Turn the lights off"} icon={night ? <SunIcon /> : <MoonIcon />} onClick={(event) => switchLights(event.currentTarget)} />;
}

const load = () => import("./look-menu-open");
const LookMenuOpen = lazy(load);

/** The button of the theme menu. The menu itself comes right after the page, so the page does not wait for it. */
export function LookMenu() {
  const [wanted, setWanted] = useState(false);
  const play = useSound();
  useSoon(load);
  const button = <IconButton size="sm" label="Theme and sound" icon={<span className={dot} />} sound={false} />;
  if (wanted) return <Suspense fallback={button}><LookMenuOpen trigger={button} /></Suspense>;
  return <IconButton {...button.props} aria-haspopup="menu" aria-expanded={false} onClick={() => { play("pop"); setWanted(true); }} />;
}
