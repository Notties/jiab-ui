"use client";
import { Breadcrumbs } from "@jiab-ui/react";
import { HomeColorIcon } from "@jiab-ui/react/icons";
import { DemoLink } from "@/components/demo-link";

export function Basic() {
  return (
    <Breadcrumbs
      linkAs={DemoLink}
      items={[
        { label: "Home", href: "/home", icon: <HomeColorIcon /> },
        { label: "Shop", href: "/shop" },
        { label: "Fruit", href: "/shop/fruit" },
        { label: "Mango" },
      ]}
    />
  );
}
