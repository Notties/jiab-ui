"use client";
import { Drawer } from "@jiab-ui/react";
import { SideNav } from "./side-nav";

/** The list of all pages, in a drawer. Loaded by site-header.tsx. */
export default function AllPages({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  return <Drawer side="left" open={open} onOpenChange={onOpenChange} title="All pages"><SideNav large onGo={() => onOpenChange(false)} /></Drawer>;
}
