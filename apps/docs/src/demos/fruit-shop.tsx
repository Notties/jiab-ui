"use client";
import { Banner, Breadcrumbs, Button, Card, CardArt, CardText, CardTitle, Footer, NavBar, Pagination, useToast } from "@jiab-ui/react";
import { useState } from "react";
import { Art } from "@/components/art";
import { DemoLink } from "@/components/demo-link";

const links = [
  { label: "Home", href: "/home" },
  { label: "Shop", href: "/shop" },
  { label: "Recipes", href: "/recipes" },
  { label: "About", href: "/about" },
];

const shelf = [
  { name: "Mango", price: 180, art: "mango", color: "coin" }, { name: "Coconut", price: 90, art: "coconut", color: "rare" }, { name: "Banana", price: 60, art: "banana", color: "special" },
  { name: "Mangosteen", price: 210, art: "mangosteen", color: "common" }, { name: "Chili", price: 40, art: "chili", color: "rare" }, { name: "Butterfly pea", price: 75, art: "butterfly-pea", color: "coin" },
] as const;

const brand = <span className="flex items-center gap-2.5"><Art name="mango" className="size-10" />Mango House</span>;

export function FruitShop() {
  const [page, setPage] = useState(1);
  const [note, setNote] = useState(true);
  const toast = useToast();
  return (
    <div className="surface-sky @container grid grid-cols-1 gap-5 rounded-[1.375rem] p-3 @lg:p-5">
      <NavBar label="Shop" linkAs={DemoLink} brand={brand} links={links} current="/shop" actions={<Button size="sm">Order now</Button>} />
      {note && <Banner title="Free delivery until Sunday" onClose={() => setNote(false)} />}
      <Breadcrumbs label="Breadcrumbs in the shop" linkAs={DemoLink} items={[{ label: "Home", href: "/home" }, { label: "Shop" }]} />
      {/* the stall: an awning, and a wooden wall under it */}
      <div aria-hidden="true" className="relative z-1 -mb-15 lifted [--lip:var(--jiab-main-lip)]">
        <div className="h-16 rounded-t-3xl bg-main pattern-stripes scalloped [--pattern:#fff]" />
      </div>
      <div className="surface-wood mx-1.5 raised rounded-b-[1.625rem] px-3 pt-15 pb-6 @lg:mx-3 @lg:px-5">
        <ul className="grid gap-5 @lg:grid-cols-3">
          {shelf.slice((page - 1) * 3, page * 3).map((fruit) => (
            <li key={fruit.name}>
              <Card className="h-full">
                <CardArt color={fruit.color}><Art name={fruit.art} /></CardArt>
                <CardTitle>{fruit.name}</CardTitle>
                <CardText className="mb-3.5">{fruit.price} baht a box</CardText>
                <Button size="sm" className="mx-auto mt-auto" onClick={() => toast.show({ title: fruit.name, text: "Added to your basket", art: <Art name={fruit.art} /> })}>Add</Button>
              </Card>
            </li>
          ))}
        </ul>
        <Pagination className="mt-6" label="Pages of the shop" page={page} total={2} onPageChange={setPage} />
      </div>
      <Footer
        linkAs={DemoLink}
        brand={brand}
        text="Fruit from our garden, in a box at your door."
        groups={[
          { title: "Shop", links: [{ label: "Fruit", href: "/fruit" }, { label: "Gift boxes", href: "/gifts" }] },
          { title: "Help", links: [{ label: "Delivery", href: "/delivery" }, { label: "Contact", href: "/contact" }] },
        ]}
        end="© 2027 Mango House"
      />
    </div>
  );
}
