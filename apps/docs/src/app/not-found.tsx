import { ButtonLink, EmptyState } from "@jiab-ui/react";
import Link from "next/link";
import { Art } from "@/components/art";

export default function NotFound() {
  return (
    <main className="surface-sky grid min-h-dvh place-items-center px-4">
      <EmptyState as="h1" art={<Art name="kitty" eager className="w-auto" />} title="This page is not here" actions={<><ButtonLink render={<Link href="/components" />}>See components</ButtonLink><ButtonLink variant="quiet" render={<Link href="/" />}>Go home</ButtonLink></>}>
        The address may have a typo, or the page has moved.
      </EmptyState>
    </main>
  );
}
