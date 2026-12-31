import type { Metadata } from "next";
import { Dashboard } from "@/demos/dashboard";

export const metadata: Metadata = { title: "Dashboard" };

export default function DashboardScreen() {
  return <Dashboard />;
}
