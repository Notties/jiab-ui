"use client";
import { LocalRoom, PartyMap, type Look, type MapSound, type PartyEngine, type Person } from "@jiab-ui/party-map";
import { GearIcon, IconButton, prefersReducedMotion, useSound, type SoundName } from "@jiab-ui/react";
import { useEffect, useEffectEvent, useState } from "react";
import { DebugMenu } from "./debug";
import { MapHud, type Open } from "./hud";
import { Loading } from "./loading";
import { Picker } from "./picker";
import { readSaved, writeSaved, type Settings } from "./saved";

const sounds: Record<MapSound, readonly [SoundName, number?]> = {
  tap: ["tap"], pick: ["pick"], walk: ["drop"], hello: ["chirp"], love: ["heart"], five: ["clap"], snap: ["snap"], laugh: ["bubble", 1], join: ["tada"], give: ["gift"], draw: ["shake"], found: ["coin"], gold: ["sparkle"],
  clap: ["clap"], popper: ["confetti"], count: ["count"], go: ["go"], roll: ["drum"],
};
const isTyping = (t: EventTarget | null) => t instanceof HTMLElement && (t.isContentEditable || (t instanceof HTMLInputElement && !["radio", "checkbox", "range"].includes(t.type)));

function apply(room: LocalRoom, engine: PartyEngine | null, s: Settings) {
  room.paused = s.paused;
  room.size = (0.19 * s.size) / 100;
  if (room.tapsEach !== Number(s.taps)) room.setTapsEach(Number(s.taps));
  if (room.state.people.length !== s.people) room.setPeople(s.people);
  if (!engine) return;
  engine.speed = Number(s.speed);
  if (engine.quality.mode !== s.quality) engine.setQuality(s.quality);
}

export function Party() {
  const [saved] = useState(readSaved);
  const [presenting] = useState(() => new URLSearchParams(location.search).get("present") === "1");
  const [me, setMe] = useState({ name: saved.name, look: saved.look });
  const [settings, setSettings] = useState(saved.settings);
  const [room] = useState(() => {
    const made = new LocalRoom({ me: { name: saved.name.trim() || "You", look: saved.look }, people: saved.settings.people, tapsEach: Number(saved.settings.taps), calm: prefersReducedMotion });
    apply(made, null, saved.settings);
    return made;
  });
  const [picking, setPicking] = useState(!presenting);
  const [engine, setEngine] = useState<PartyEngine | null>(null);
  const [part, setPart] = useState(0);
  const [friend, setFriendNow] = useState<Person | null>(null);
  const [open, setOpen] = useState<Open>(null);
  const [photo, setPhoto] = useState<{ url: string; names: string[] } | null>(null);
  const [said, setSaid] = useState("");
  const [debug, setDebug] = useState(false);
  const [hidden, setHidden] = useState(presenting);
  const play = useSound();

  const setFriend = (who: Person | null) => { setFriendNow(who); engine?.setFriend(who); };
  const change = (next: Partial<Settings>) => {
    const all = { ...settings, ...next };
    setSettings(all);
    apply(room, engine, all);
    writeSaved({ settings: all });
    if (next.people !== undefined || next.taps !== undefined) setFriendNow(null);
  };
  const go = () => {
    const name = me.name.trim();
    writeSaved({ name, look: me.look });
    (engine ?? room).setMe(name || "You", me.look);
    setPicking(false);
    if (room.state.mode === "free") room.arrive();
  };
  const closePhoto = () => { if (photo) URL.revokeObjectURL(photo.url); setPhoto(null); };
  const hide = () => { setDebug(false); setHidden(true); };

  const onKey = useEffectEvent((e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || picking || isTyping(e.target)) return;
    // the key's place, so it also works with a Thai keyboard
    if (e.code === "KeyD") { setHidden(false); setDebug(!debug); }
    else if (e.code === "KeyH") { if (hidden) setHidden(false); else hide(); }
  });
  useEffect(() => {
    const listen = (e: KeyboardEvent) => onKey(e);
    addEventListener("keydown", listen);
    return () => removeEventListener("keydown", listen);
  }, []);

  return (
    <div className="fixed inset-0 overflow-hidden bg-[#6cc6e4]">
      <PartyMap
        room={room}
        playing={!picking}
        calm={prefersReducedMotion}
        onProgress={setPart}
        onReady={(e) => { if (e) apply(room, e, settings); setEngine(e); }}
        onSound={(name, step) => { const [sound, at] = sounds[name]; play(sound, step ?? at); }}
        onSay={setSaid}
        onMeet={(who) => { setOpen(null); setFriend(who); play("pick", 2); }}
        onPhoto={setPhoto}
      />
      {engine && !picking && (
        <MapHud
          engine={engine} friend={friend} setFriend={setFriend} photo={photo} closePhoto={closePhoto} open={open} setOpen={setOpen}
          corner={!hidden && <IconButton size="sm" className="pointer-events-auto bg-paper" label="Debug menu" icon={<GearIcon />} aria-expanded={debug} onClick={() => setDebug(!debug)} />}
        />
      )}
      {engine && !picking && debug && (
        <div className="pointer-events-none absolute inset-0 z-20 text-body">
          <DebugMenu engine={engine} room={room} settings={settings} onChange={change} onClose={() => setDebug(false)} onHide={hide} onPicker={() => { setDebug(false); setFriend(null); setPicking(true); }} />
        </div>
      )}
      {!picking && !engine && <Loading part={part} />}
      {picking && <Picker name={me.name} look={me.look} onGo={go} onChange={(name: string, look: Look) => setMe({ name, look })} />}
      <p aria-live="polite" className="sr-only">{said}</p>
    </div>
  );
}
