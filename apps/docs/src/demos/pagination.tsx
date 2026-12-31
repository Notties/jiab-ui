"use client";
import { Pagination } from "@jiab-ui/react";
import { useState } from "react";
import { DemoLink } from "@/components/demo-link";

export function Basic() {
  const [page, setPage] = useState(5);
  return <Pagination page={page} total={12} onPageChange={setPage} />;
}

export function WithLinks() {
  return <Pagination label="Pages, with links" page={2} total={4} href="/shop?page={page}" linkAs={DemoLink} />;
}

export function Narrow() {
  const [page, setPage] = useState(1);
  return <Pagination label="Pages, narrow" className="max-w-[300px]" page={page} total={12} onPageChange={setPage} />;
}
