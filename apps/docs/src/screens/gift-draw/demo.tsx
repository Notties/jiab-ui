"use client";
import { Button, ButtonLink, ChevronLeftIcon, cn, Dialog, DialogClose, IconButton, RepeatIcon, useSound } from "@jiab-ui/react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Art } from "@/components/art";
import { isMoment, type Moment } from "@/party/show";
import { Guest } from "./guest";
import { Host } from "./host";
import { Announcer, Scene } from "./parts";
import { useParty, type PartyControls } from "./use-party";

type View = "guest" | "host";

/** The whole screen of a phone. `?at=turn` opens one moment, `?code=NAK227` fills in the room code. */
export function GiftDrawDemo() {
  const query = useSearchParams();
  const at = query.get("at");
  return <FullScreen key={at} at={isMoment(at) ? at : null} code={query.get("code") ?? undefined} />;
}

function FullScreen({ at, code }: { at: Moment | null; code?: string }) {
  const party = useParty(at);
  const [view, setView] = useState<View>("guest");
  return (
    <Scene className="h-dvh">
      <div className="mx-auto flex h-full max-w-[430px] flex-col">
        <Strip party={party} view={view} onViewChange={setView} />
        {view === "guest" ? <Guest key={party.show.seed} party={party} as="h2" code={code} /> : <Host party={party} as="h2" />}
      </div>
      <Announcer key={view} show={party.show} view={view} />
    </Scene>
  );
}

/** Demo controls. Not part of the app. */
function Strip({ party, view, onViewChange }: { party: PartyControls; view: View; onViewChange: (view: View) => void }) {
  const play = useSound();
  const [asking, setAsking] = useState<"leave" | "restart" | null>(null);
  const { step, joining } = party.show;
  const running = step !== "end" && (step !== "lobby" || joining !== "code");
  return (
    <div role="group" aria-label="Demo controls" className="flex flex-none flex-wrap items-center gap-1.5 bg-dark px-2.5 pt-[max(0.375rem,env(safe-area-inset-top))] pb-1.5 text-white [--ring:#fff] min-[431px]:rounded-b-[1.75rem]">
      {running ? (
        <IconButton size="sm" variant="ink" label="Leave the demo" icon={<ChevronLeftIcon />} sound={false} onClick={() => setAsking("leave")} />
      ) : (
        <ButtonLink size="sm" variant="ink" aria-label="Leave the demo" className="w-12 px-0" icon={<ChevronLeftIcon />} render={<Link href="/examples/gift-draw" />} />
      )}
      <div role="group" aria-label="Look as" className="flex rounded-full bg-white/15 p-0.75">
        {(["guest", "host"] as const).map((v) => (
          <button
            key={v}
            type="button"
            aria-pressed={view === v}
            className={cn("min-h-11 cursor-pointer rounded-full px-3.5 text-body font-bold focus-visible:focus-ring", view === v && "bg-white text-dark")}
            onClick={() => {
              play("tab");
              onViewChange(v);
            }}
          >
            {v === "guest" ? "Guest" : "Host"}
          </button>
        ))}
      </div>
      <IconButton size="sm" variant="ink" label="Start over" icon={<RepeatIcon />} sound={false} className="ml-auto" onClick={() => (running ? setAsking("restart") : party.restart())} />
      {view === "guest" && joining === "in" && <Button size="sm" variant="coin" sound={false} className="px-4.5" onClick={party.press}>{step === "end" ? "Again" : "Next"}</Button>}
      <Dialog
        open={asking !== null}
        onOpenChange={(open) => !open && setAsking(null)}
        title={asking === "restart" ? "Start over?" : "Leave?"}
        art={<Art name="gift" className="w-36" />}
        actions={
          <>
            {asking === "restart" ? <DialogClose variant="primary" onClick={party.restart}>Start over</DialogClose> : <ButtonLink render={<Link href="/examples/gift-draw" />}>Leave</ButtonLink>}
            <DialogClose>Keep playing</DialogClose>
          </>
        }
      >
        {asking === "restart" ? "This night is cleared and new names are drawn." : "This night is cleared when you go."}
      </Dialog>
    </div>
  );
}
