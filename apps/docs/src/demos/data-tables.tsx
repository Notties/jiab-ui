"use client";
import { DataTables, type DataTable } from "@jiab-ui/react";
import { BasketColorIcon, BookColorIcon, ListColorIcon, TagColorIcon, UserColorIcon } from "@jiab-ui/react/icons";

const shop: DataTable[] = [
  {
    id: "users",
    name: "users",
    icon: <UserColorIcon />,
    text: "One row for everybody who has an account.",
    fields: [{ name: "id", type: "number", key: true }, { name: "name", type: "text" }, { name: "email", type: "text" }],
  },
  {
    id: "orders",
    name: "orders",
    icon: <BasketColorIcon />,
    text: "One person can have many orders. Each order belongs to one person.",
    fields: [{ name: "id", type: "number", key: true }, { name: "user_id", type: "number", to: "users.id" }, { name: "made_at", type: "date" }, { name: "sent_at", type: "date", maybe: true }],
  },
  {
    id: "items",
    name: "order_items",
    icon: <ListColorIcon />,
    text: "What is in an order, and how much of it.",
    fields: [{ name: "order_id", type: "number", to: "orders.id" }, { name: "product_id", type: "number", to: "products.id" }, { name: "count", type: "number" }],
  },
  {
    id: "products",
    name: "products",
    icon: <TagColorIcon />,
    text: "Everything the shop sells. The price of an old order never changes here.",
    fields: [{ name: "id", type: "number", key: true }, { name: "name", type: "text" }, { name: "price", type: "money" }],
  },
];

export function Basic() {
  return <DataTables label="What the shop remembers" tables={shop}>Press a table to see what it is tied to.</DataTables>;
}

const small: DataTable[] = [
  { id: "writers", name: "writers", icon: <UserColorIcon />, fields: [{ name: "id", key: true }, { name: "name" }] },
  { id: "books", name: "books", icon: <BookColorIcon />, fields: [{ name: "id", key: true }, { name: "title" }, { name: "writer_id", to: "writers.id" }] },
];

export function Simple() {
  return <DataTables label="Books and who wrote them" tables={small} />;
}
