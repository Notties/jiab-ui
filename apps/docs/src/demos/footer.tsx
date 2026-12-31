"use client";
import { Footer } from "@jiab-ui/react";
import { BasketColorIcon, ChatColorIcon } from "@jiab-ui/react/icons";
import { DemoLink } from "@/components/demo-link";

export function Basic() {
  return (
    <Footer
      linkAs={DemoLink}
      brand="Mango House"
      text="Fruit from our garden, in a box at your door."
      groups={[
        { title: "Shop", links: [{ label: "Fruit", href: "/fruit" }, { label: "Gift boxes", href: "/gifts" }] },
        { title: "Help", links: [{ label: "Delivery", href: "/delivery" }, { label: "Contact", href: "/contact" }] },
      ]}
      end="© 2027 Mango House"
    />
  );
}

export function Flat() {
  return (
    <div className="surface-panel rounded-2xl p-5">
      <Footer
        flat
        linkAs={DemoLink}
        brand="Mango House"
        text="Fruit from our garden, in a box at your door."
        groups={[
          { title: "Shop", icon: <BasketColorIcon />, links: [{ label: "Fruit", href: "/fruit" }, { label: "Gift boxes", href: "/gifts" }] },
          { title: "Help", icon: <ChatColorIcon />, links: [{ label: "Delivery", href: "/delivery" }, { label: "Contact", href: "/contact" }] },
        ]}
      />
    </div>
  );
}
