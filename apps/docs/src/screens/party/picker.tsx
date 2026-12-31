"use client";
import { coats, friendKinds, friendUrl, hats, lookLabel, randomLook, type Look } from "@jiab-ui/party-map";
import { Button, PictureChoice, RepeatIcon, Tab, Tabs, TabsList, TabsPanel, TextInput } from "@jiab-ui/react";
import { useState, type ReactNode } from "react";

const picture = (look: Look): ReactNode => (
  <span className="grid h-full place-items-center">
    {/* eslint-disable-next-line @next/next/no-img-element -- drawn from code, nothing to load */}
    <img src={friendUrl(look)} alt="" className="h-20" />
  </span>
);
const tile = "color-mix(in oklab, var(--jiab-rare), #fff 45%)";
const MOST = 16;

/** Name, friend, color and hat. One button leads to the island. */
export function Picker({ name, look, onChange, onGo }: { name: string; look: Look; onChange: (name: string, look: Look) => void; onGo: () => void }) {
  const [spin, setSpin] = useState(0);
  const set = (change: Partial<Look>) => onChange(name, { ...look, ...change });
  const tooLong = Array.from(name).length > MOST;
  return (
    <form
      className="surface-sky fixed inset-0 z-20 overflow-y-auto overscroll-contain"
      onSubmit={(e) => {
        e.preventDefault();
        if (!tooLong) onGo();
      }}
    >
      <div className="mx-auto grid min-h-full max-w-105 grid-rows-[1fr_auto] md:max-w-190">
        <div className="grid content-start gap-3 px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-4 md:grid-cols-[17rem_1fr] md:content-center md:items-center md:gap-8">
          <div className="grid justify-items-center gap-1.5">
            <h2 className="text-title font-bold">Who are you today?</h2>
            <div className="relative grid h-36 place-items-end justify-center md:h-72">
              <span aria-hidden="true" className="absolute bottom-0 h-7 w-36 rounded-[50%] bg-on-tone/12 md:w-52" />
              {/* eslint-disable-next-line @next/next/no-img-element -- drawn from code, nothing to load */}
              <img key={spin} src={friendUrl(look)} alt={lookLabel(look)} className="relative h-36 origin-bottom moving:animate-pop md:h-72" />
            </div>
            <Button size="sm" variant="quiet" icon={<RepeatIcon />} sound="shake" onClick={() => { setSpin(spin + 1); onChange(name, randomLook()); }}>Shuffle</Button>
          </div>
          <div className="grid content-start gap-3">
            <TextInput label="Your name" value={name} max={MOST} placeholder="You" autoComplete="off" enterKeyHint="done" error={tooLong ? `Use ${MOST} letters or fewer` : undefined} onValueChange={(v) => onChange(v, look)} />
            <Tabs defaultValue="friend">
              <TabsList>
                <Tab value="friend">Friend</Tab>
                <Tab value="color">Color</Tab>
                <Tab value="hat">Hat</Tab>
              </TabsList>
              <TabsPanel value="friend">
                <PictureChoice label={<span className="sr-only">Friend</span>} columns={3} value={look.friend} onValueChange={(friend) => set({ friend })} options={friendKinds.map((f) => ({ ...f, color: tile, art: picture({ ...look, friend: f.value, hat: "none" }) }))} />
              </TabsPanel>
              <TabsPanel value="color">
                <PictureChoice label={<span className="sr-only">Color</span>} columns={4} value={look.coat} onValueChange={(coat) => set({ coat })} options={coats.map((c) => ({ value: c.value, label: c.label, color: c.color, art: null }))} />
              </TabsPanel>
              <TabsPanel value="hat">
                <PictureChoice label={<span className="sr-only">Hat</span>} columns={4} value={look.hat} onValueChange={(hat) => set({ hat })} options={hats.map((h) => ({ ...h, color: tile, art: picture({ ...look, hat: h.value }) }))} />
              </TabsPanel>
            </Tabs>
          </div>
        </div>
        <div className="sticky bottom-0 z-1 bg-linear-to-t from-sky-3 via-sky-3 to-transparent px-4 pt-5 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <Button type="submit" size="lg" fullWidth sound="claim" disabled={tooLong}>Go to the island</Button>
        </div>
      </div>
    </form>
  );
}
