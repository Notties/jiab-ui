"use client";
import { Button, RepeatIcon } from "@jiab-ui/react";
import type { ReactNode } from "react";
import { moments } from "@/party/show";
import { Guest } from "./guest";
import { Host } from "./host";
import { Announcer, Scene } from "./parts";
import { useParty } from "./use-party";

/** Two phones, one party: press on the host and the guest moves along. */
export function SideBySide() {
  const party = useParty();
  return (
    <div className="grid w-full gap-6">
      <div className="flex justify-center gap-6">
        <Phone title="Guest phone"><Guest key={party.show.seed} party={party} as="h4" /></Phone>
        <Phone title="Host phone"><Host party={party} as="h4" /></Phone>
      </div>
      <Announcer show={party.show} view="host" />
      <div>
        <h3 className="mb-2.5 text-label font-bold">Jump to</h3>
        <div className="flex flex-wrap gap-2.5">
          {moments.map((m) => <Button key={m.id} size="sm" variant="quiet" onClick={() => party.send({ type: "jump", to: m.id })}>{m.title}</Button>)}
          <Button size="sm" variant="ink" icon={<RepeatIcon />} onClick={party.restart}>Start over</Button>
        </div>
      </div>
    </div>
  );
}

function Phone({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="grid justify-items-center gap-3">
      <h3 className="text-label font-bold">{title}</h3>
      <Scene className="box-content flex h-[780px] w-[390px] flex-col rounded-[52px] border-10 border-panel-deep">{children}</Scene>
    </section>
  );
}
