"use client";
import { ButtonLink, TileChoice } from "@jiab-ui/react";
import { LaptopColorIcon, PhoneColorIcon, TabletColorIcon } from "@jiab-ui/react/icons";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const screens = [
  { value: "wide", label: "Computer", art: <LaptopColorIcon />, width: 1280 },
  { value: "tablet", label: "Tablet", art: <TabletColorIcon />, width: 820 },
  { value: "phone", label: "Phone", art: <PhoneColorIcon />, width: 390 },
] as const;
const HEIGHT = 680;

/** A whole page in a frame, as wide as a computer, a tablet or a phone. It is the real page, only drawn smaller. */
export function PageFrame({ src, title }: { src: string; title: string }) {
  const [screen, setScreen] = useState<(typeof screens)[number]["value"]>("wide");
  const [room, setRoom] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const watch = new ResizeObserver(([entry]) => setRoom(entry!.contentRect.width));
    watch.observe(box.current!);
    return () => watch.disconnect();
  }, []);
  const { width } = screens.find((s) => s.value === screen)!;
  const scale = room ? Math.min(1, room / width) : 0.75;
  return (
    <>
      <div className="surface-panel hidden gap-5 rounded-[1.75rem] p-5 md:grid">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl min-w-96 flex-1"><TileChoice label="Look at it on" columns={3} words="beside" options={screens} value={screen} onValueChange={setScreen} /></div>
          <ButtonLink variant="quiet" render={<Link href={src} />}>Open the whole page</ButtonLink>
        </div>
        <div ref={box} className="overflow-hidden" style={{ height: HEIGHT }}>
          <div className="mx-auto h-full overflow-hidden rounded-2xl border-3 border-panel-deep bg-paper" style={{ width: width * scale }}>
            <iframe src={src} title={title} loading="lazy" className="block origin-top-left" style={{ width, height: HEIGHT / scale, scale }} />
          </div>
        </div>
      </div>
      <div className="surface-panel grid justify-items-center gap-3 rounded-[1.75rem] px-4 py-8 text-center md:hidden">
        <p className="text-lead text-pretty">It is a whole page, so it wants the whole screen.</p>
        <ButtonLink size="lg" fullWidth className="max-w-96" render={<Link href={src} />}>Open the page</ButtonLink>
      </div>
    </>
  );
}
