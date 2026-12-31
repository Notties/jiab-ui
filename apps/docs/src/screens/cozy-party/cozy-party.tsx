"use client";
import { ButtonLink, cn } from "@jiab-ui/react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useReducer, type ReactNode } from "react";
import { Home, Invite, Join, Look, NewRoom, Wait, Wrap } from "./before";
import { friends, isMoment, newNight, openAt, reduce } from "./night";
import type { StepProps } from "./parts";
import { Draw, End } from "./show";

const stars = [[22, 40, 2], [64, 110, 1.4], [98, 26, 1.7], [150, 74, 2.2], [196, 30, 1.4], [236, 120, 1.7], [282, 52, 2.1], [330, 96, 1.5], [368, 28, 2], [46, 186, 1.5], [312, 178, 1.6], [180, 160, 1.3]] as const;

/** The product keeps its own colors, whatever theme the page around it has. */
export function Evening({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div data-theme="campfire" className={cn("jiab surface-night text-white relative isolate flex flex-col overflow-hidden", className)}>
      <svg aria-hidden="true" viewBox="0 0 390 220" preserveAspectRatio="xMidYMin slice" className="absolute inset-x-0 top-0 -z-1 w-full fill-coin/75">
        {stars.map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} />)}
      </svg>
      {children}
    </div>
  );
}

/** All screens of one night. */
export function Screens({ night, send, leave, still }: StepProps & { leave?: ReactNode; still?: boolean }) {
  const { place, here } = night;
  // friends come in one after the other while you are busy
  useEffect(() => {
    if (here >= friends.length || place === "home" || place === "room" || place === "join") return;
    const clock = setTimeout(() => send({ type: "arrive" }), 1600);
    return () => clearTimeout(clock);
  }, [here, place, send]);
  const step = { night, send };
  switch (place) {
    case "home": return <Home {...step} leave={leave} still={still} />;
    case "room": return <NewRoom {...step} />;
    case "invite": return <Invite {...step} />;
    case "join": return <Join {...step} />;
    case "look": return <Look {...step} />;
    case "wait": return <Wait {...step} />;
    case "wrap": return <Wrap {...step} />;
    case "draw": return <Draw key={night.seed} {...step} />;
    case "end": return <End {...step} />;
  }
}

/** The whole screen of a phone. `?at=draw` opens one moment. */
export function CozyParty() {
  const at = useSearchParams().get("at");
  const [night, send] = useReducer(reduce, at, (start) => (isMoment(start) ? openAt(start) : newNight()));
  return (
    <Evening className="h-dvh">
      <div className="mx-auto flex min-h-0 w-full max-w-[430px] flex-1 flex-col">
        <Screens night={night} send={send} leave={<ButtonLink size="sm" variant="ink" render={<Link href="/examples/cozy-party" />}>About this example</ButtonLink>} />
      </div>
    </Evening>
  );
}
