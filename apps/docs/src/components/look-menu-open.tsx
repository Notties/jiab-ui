"use client";
import { Menu, MenuChoice, MenuDivider, MenuSwitch } from "@jiab-ui/react";
import { themeNames } from "@jiab-ui/tokens";
import type { ReactElement } from "react";
import { dot } from "./look-menu";
import { setLook, switchLights, themeTitles, useLook, useMouse, useSystemContrast, useSystemStill } from "./look";

const themes = themeNames.map((name) => ({ value: name, label: themeTitles[name], icon: <span data-theme={name} className={dot} /> }));

/** Theme, contrast, sound, movement and cursor, for the whole site. Loaded by look-menu.tsx, and open from the start. */
export default function LookMenuOpen({ trigger }: { trigger: ReactElement<Record<string, unknown>> }) {
  const look = useLook();
  const system = useSystemContrast();
  const still = useSystemStill();
  const mouse = useMouse();
  const more = look.contrast ? look.contrast === "more" : system;
  return (
    <Menu align="end" defaultOpen trigger={trigger}>
      <MenuChoice label="Theme" value={look.theme} onValueChange={(theme) => setLook({ theme })} options={themes} />
      <MenuDivider />
      <MenuSwitch checked={look.mode === "night"} onCheckedChange={() => switchLights()}>Night</MenuSwitch>
      <MenuSwitch checked={more} onCheckedChange={(on) => setLook({ contrast: on ? "more" : "normal" })}>More contrast</MenuSwitch>
      <MenuSwitch checked={look.sound} onCheckedChange={(sound) => setLook({ sound })}>Sound</MenuSwitch>
      {!still && <MenuSwitch checked={look.motion} onCheckedChange={(motion) => setLook({ motion })}>Movement</MenuSwitch>}
      {mouse && <MenuSwitch checked={look.cursor} onCheckedChange={(cursor) => setLook({ cursor })}>Cute cursor</MenuSwitch>}
    </Menu>
  );
}
