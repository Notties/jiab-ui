import type { Metadata } from "next";
import { Profile } from "@/demos/profile";

export const metadata: Metadata = { title: "Profile" };

export default function ProfileScreen() {
  return <Profile />;
}
