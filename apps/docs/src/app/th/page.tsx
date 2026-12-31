import { Home } from "@/components/home";
import { homeMeta } from "@/docs/seo";

export const metadata = homeMeta("th");

export default function ThaiHomePage() {
  return <Home lang="th" />;
}
