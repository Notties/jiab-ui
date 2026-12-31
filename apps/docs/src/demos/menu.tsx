"use client";
import { BinIcon, Button, CopyIcon, GearIcon, HeartIcon, IconButton, Menu, MenuChoice, MenuDivider, MenuGroup, MenuItem, MenuLink, MenuSwitch, MoreIcon, PenIcon, SortIcon, UserIcon, useToast } from "@jiab-ui/react";
import { useState } from "react";
import { DemoLink } from "@/components/demo-link";

export function Basic() {
  const toast = useToast();
  return (
    <Menu trigger={<IconButton label="More" icon={<MoreIcon />} sound={false} />}>
      <MenuItem icon={<PenIcon />} onClick={() => toast.show({ title: "Rename" })}>Rename</MenuItem>
      <MenuItem icon={<CopyIcon />} onClick={() => toast.show({ title: "Copied" })}>Copy</MenuItem>
      <MenuDivider />
      <MenuItem danger icon={<BinIcon />} onClick={() => toast.show({ title: "Removed" })}>Remove</MenuItem>
    </Menu>
  );
}

export function WithGroup() {
  return (
    <Menu trigger={<Button variant="quiet" icon={<UserIcon />} sound={false}>Account</Button>}>
      <MenuGroup label="Mali">
        <MenuLink icon={<UserIcon />} render={<DemoLink href="/profile" />}>Profile</MenuLink>
        <MenuLink icon={<HeartIcon />} render={<DemoLink href="/favorites" />}>Favorites</MenuLink>
        <MenuItem icon={<GearIcon />} disabled>Settings</MenuItem>
      </MenuGroup>
    </Menu>
  );
}

export function Choices() {
  const [order, setOrder] = useState("new");
  const [ripe, setRipe] = useState(true);
  return (
    <Menu trigger={<Button variant="quiet" icon={<SortIcon />} sound={false}>Sort</Button>}>
      <MenuChoice
        label="Show first"
        value={order}
        onValueChange={setOrder}
        options={[{ value: "new", label: "Newest" }, { value: "price", label: "Lowest price" }]}
      />
      <MenuDivider />
      <MenuSwitch checked={ripe} onCheckedChange={setRipe}>Only ripe fruit</MenuSwitch>
    </Menu>
  );
}
