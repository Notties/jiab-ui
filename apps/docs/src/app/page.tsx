import { Home } from "@/components/home";
import { homeMeta } from "@/docs/seo";

export const metadata = homeMeta("en");

export default function HomePage() {
  return <Home lang="en" />;
}
