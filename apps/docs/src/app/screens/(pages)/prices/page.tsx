import type { Metadata } from "next";
import { Prices } from "@/demos/prices";

export const metadata: Metadata = { title: "Prices" };

export default function PricesScreen() {
  return <Prices />;
}
