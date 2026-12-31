import { notSearched } from "@/docs/seo";

export const metadata = notSearched;

export default function ScreensLayout({ children }: LayoutProps<"/screens">) {
  return children;
}
