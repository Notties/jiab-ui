import { SideNav } from "@/components/side-nav";
import { SiteHeader } from "@/components/site-header";

export default function DocsLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="min-h-dvh bg-paper text-ink [--ring:var(--jiab-accent)]">
      <SiteHeader />
      <div className="mx-auto max-w-[90rem] lg:grid lg:grid-cols-[17.5rem_minmax(0,1fr)]">
        <aside data-side-nav="" className="sticky top-17 hidden h-[calc(100dvh-4.25rem)] overflow-y-auto overscroll-contain [scrollbar-color:var(--jiab-panel-deep)_transparent] [scrollbar-width:thin] border-r-3 border-panel-soft px-4 lg:block">
          <SideNav />
        </aside>
        <main id="content" className="min-w-0 px-3 pt-4 pb-20 sm:px-6 sm:pt-6 lg:px-10 lg:pt-8">{children}</main>
      </div>
    </div>
  );
}
