"use client";
import { Avatar, EmptyState, Table, Tag } from "@jiab-ui/react";
import { BasketColorIcon } from "@jiab-ui/react/icons";
import { Art } from "@/components/art";

const today = [
  { id: 1042, name: "Mali", art: <Art name="elephant" />, color: "#86c7ed", fruit: "Mango", total: 1080, ready: true },
  { id: 1043, name: "Tokto", art: <Art name="gecko" />, color: "#f8d179", fruit: "Coconut", total: 540, ready: false },
  { id: 1044, name: "Jaew", art: <Art name="duck" />, color: "#bdb1ee", fruit: "Banana", total: 60, ready: true },
];

export function Basic() {
  return (
    <Table
      caption="Orders today"
      art={<BasketColorIcon />}
      rows={today}
      rowKey={(o) => o.id}
      rowArt={(o) => <Avatar color={o.color}>{o.art}</Avatar>}
      defaultSort={{ key: "total", down: true }}
      columns={[
        { key: "name", title: "Friend", sort: true },
        { key: "fruit", title: "Fruit", sort: true },
        { key: "ready", title: "Status", cell: (o) => (o.ready ? <Tag variant="go">Ready</Tag> : <Tag>Packing</Tag>) },
        { key: "total", title: "Total", sort: true, align: "end", cell: (o) => `${o.total.toLocaleString("en")} baht` },
      ]}
    />
  );
}

const scores = [
  { name: "น้ำฝน", boxes: 12, gifts: 3 },
  { name: "Boonma", boxes: 9, gifts: 5 },
  { name: "Fern", boxes: 7, gifts: 1 },
];

export function Plain() {
  return (
    <Table
      caption="Scores of the box hunt"
      captionHidden
      rows={scores}
      rowKey={(s) => s.name}
      columns={[
        { key: "name", title: "Friend" },
        { key: "boxes", title: "Boxes found", align: "end" },
        { key: "gifts", title: "Gifts", align: "end" },
      ]}
    />
  );
}

export function Empty() {
  return (
    <Table
      caption="Orders tomorrow"
      art={<BasketColorIcon />}
      rows={[]}
      rowKey={() => ""}
      columns={[{ key: "name", title: "Friend" }, { key: "total", title: "Total", align: "end" }]}
      empty={<EmptyState art={<BasketColorIcon />} title="No orders yet">They show up here as soon as they come in.</EmptyState>}
    />
  );
}
