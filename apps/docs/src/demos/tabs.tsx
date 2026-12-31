"use client";
import { Tab, Tabs, TabsList, TabsPanel } from "@jiab-ui/react";
import { CombColorIcon, GlassesColorIcon, PantsColorIcon, ShirtColorIcon } from "@jiab-ui/react/icons";
import { Art } from "@/components/art";

export function Basic() {
  return (
    <Tabs defaultValue="bag" className="w-full">
      <TabsList aria-label="My farm">
        <Tab value="bag">Bag</Tab>
        <Tab value="tasks">Tasks</Tab>
        <Tab value="shop">Shop</Tab>
      </TabsList>
      <TabsPanel value="bag" className="text-lead">11 of 12 slots used.</TabsPanel>
      <TabsPanel value="tasks" className="text-lead">2 things left to do today.</TabsPanel>
      <TabsPanel value="shop" className="text-lead">Closes at 6 pm.</TabsPanel>
    </Tabs>
  );
}

const pages = [
  { value: "gifts", title: "Gifts", art: "gift", text: "Three are wrapped." },
  { value: "wishes", title: "Wishes", art: "lantern", text: "Mali and Tokto wrote to you.", count: 2 },
] as const;

export function WithCount() {
  return (
    <Tabs defaultValue="gifts" className="w-full">
      <TabsList aria-label="Party">
        {pages.map((p) => <Tab key={p.value} value={p.value} count={"count" in p ? p.count : 0}>{p.title}</Tab>)}
      </TabsList>
      {pages.map((p) => (
        <TabsPanel key={p.value} value={p.value} className="flex items-center gap-4 text-lead">
          <Art name={p.art} className="w-20" />
          {p.text}
        </TabsPanel>
      ))}
    </Tabs>
  );
}

const looks = [
  { value: "hair", title: "Hair", icon: <CombColorIcon />, text: "Short, long or curly." },
  { value: "top", title: "Top", icon: <ShirtColorIcon />, text: "Shirts and sweaters." },
  { value: "bottom", title: "Bottom", icon: <PantsColorIcon />, text: "Pants and skirts." },
  { value: "extras", title: "Extras", icon: <GlassesColorIcon />, text: "Glasses, hats and scarves." },
];

export function WithIcons() {
  return (
    <Tabs defaultValue="top" className="w-full">
      <TabsList aria-label="Dress up">
        {looks.map((l) => <Tab key={l.value} value={l.value} icon={l.icon}>{l.title}</Tab>)}
      </TabsList>
      {looks.map((l) => <TabsPanel key={l.value} value={l.value} className="text-lead">{l.text}</TabsPanel>)}
    </Tabs>
  );
}
