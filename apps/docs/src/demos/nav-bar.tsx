"use client";
import { Button, NavBar } from "@jiab-ui/react";
import { Art } from "@/components/art";
import { DemoLink, useDemoPath } from "@/components/demo-link";

const links = [
  { label: "Home", href: "/home" },
  { label: "Shop", href: "/shop" },
  { label: "Recipes", href: "/recipes" },
  { label: "About", href: "/about" },
];

const brand = <span className="flex items-center gap-2.5"><Art name="mango" className="size-10" />Mango House</span>;

export function Basic() {
  const here = useDemoPath("/shop");

  return <NavBar linkAs={DemoLink} brand={brand} links={links} current={here} />;
}

export function Narrow() {
  return (
    <div className="w-full max-w-[358px]">
      <NavBar linkAs={DemoLink} brand={brand} links={links} current="/shop" actions={<Button size="sm">Order now</Button>} />
    </div>
  );
}
