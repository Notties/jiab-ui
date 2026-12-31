"use client";
import { MAX_PEOPLE, type LocalRoom, type PartyEngine, type QualityMode } from "@jiab-ui/party-map";
import { Button, Slider, Switch, useToast } from "@jiab-ui/react";
import { useEffect, useState, type ReactNode } from "react";
import { Panel, Pills } from "./pieces";
import { speeds, tapChoices, type Settings } from "./saved";

type Report = ReturnType<PartyEngine["report"]>;
const ms = (n: number) => `${n.toFixed(1)} ms`;
const steps = ["2x sharp", "1.5x sharp", "1.25x sharp", "1.25x, no glow"];

function words(r: Report) {
  return [
    `Party island, ${new Date().toISOString()}`, `Phase: ${r.mode}, people: ${r.people}, on screen: ${r.drawn}`, `Screen: ${r.screen}, sharpness ${r.dpr}, quality ${r.quality} (${steps[r.step]})`,
    `Frames per second: ${r.fps.toFixed(1)}`, `95% of frames under: ${ms(r.p95)}`, `Slowest frame: ${ms(r.slowest)}`, `Work per frame, 95%: ${ms(r.work95)}`, `Frames measured: ${r.frames}`, navigator.userAgent,
  ].join("\n");
}
/** The clipboard is off on plain http addresses, so there is an older way too. */
async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const box = document.createElement("textarea");
    box.value = text;
    box.style.cssText = "position:fixed;top:0;opacity:0";
    document.body.append(box);
    box.select();
    const done = document.execCommand("copy");
    box.remove();
    return done;
  }
}

const Group = ({ title, children }: { title: string; children: ReactNode }) => (
  <div role="group" aria-label={title} className="grid gap-2 rounded-3xl bg-panel-soft p-3">
    <h3 className="pl-1 text-lead font-bold">{title}</h3>
    {children}
  </div>
);

/** For whoever presents: jump anywhere, make things happen, watch the frame times. */
export function DebugMenu({ engine, room, settings, onChange, onClose, onHide, onPicker }: {
  engine: PartyEngine;
  room: LocalRoom;
  settings: Settings;
  onChange: (change: Partial<Settings>) => void;
  onClose: () => void;
  onHide: () => void;
  onPicker: () => void;
}) {
  const toast = useToast();
  const [report, setReport] = useState<Report>(() => engine.report());
  useEffect(() => {
    const timer = setInterval(() => setReport(engine.report()), 500);
    return () => clearInterval(timer);
  }, [engine]);
  const act = (label: string, run: () => void) => (
    <Button key={label} size="sm" variant="quiet" className="min-h-11 px-3.5 text-body" onClick={run}>{label}</Button>
  );
  const others = room.state.people.length > 1;

  return (
    <Panel title="Debug" onClose={onClose} className="z-20 flex max-h-[min(62%,34rem)] flex-col md:right-2.5 md:left-auto md:mx-0 md:max-h-[calc(100%-5.5rem)] md:w-92">
      <div className="grid gap-2.5 overflow-y-auto overscroll-contain rounded-3xl">
        <Group title="Go to">
          <div className="flex flex-wrap gap-1.5">
            {act("Character", onPicker)}
            {act("Free time", () => engine.send({ type: "mode", mode: "free" }))}
            {act("Draw time", () => engine.send({ type: "mode", mode: "draw" }))}
            {act("Big prize", () => engine.send({ type: "mode", mode: "prize", prize: 0 }))}
          </div>
        </Group>
        <Group title="Make it happen">
          <div className="flex flex-wrap gap-1.5">
            {others && act("Call my number", () => room.cueMe("called"))}
            {others && act("Let me draw", () => room.cueMe("draw"))}
            {act("Drop a box", () => room.dropBox(false, room.state.me))}
            {act("Drop a gold box", () => room.dropBox(true, room.state.me))}
            {others && act("Gather at the big present", () => room.gatherAtPresent())}
            {act("Everyone cheers", () => room.everyoneCheers())}
            {act("Fill the bar", () => room.fillBar())}
            {act("I win", () => room.win("me"))}
            {others && act("Someone else wins", () => room.win("other"))}
            {act("Reset scores", () => room.resetScores())}
          </div>
        </Group>
        <Group title="Friends">
          <Slider label="People" min={1} max={MAX_PEOPLE} value={settings.people} onValueChange={(people) => onChange({ people })} />
          <div className="flex gap-1.5">
            {[30, 60, 100, 150].map((n) => <Button key={n} size="sm" variant={settings.people === n ? "ink" : "quiet"} aria-pressed={settings.people === n} className="min-h-11 flex-1 px-2 text-body" onClick={() => onChange({ people: n })}>{n}</Button>)}
          </div>
          <Slider label="Character size" min={80} max={140} step={5} value={settings.size} format={(n) => `${n}%`} onValueChange={(size) => onChange({ size })} />
          <Pills label="Speed" value={settings.speed} onValueChange={(speed) => onChange({ speed })} options={speeds.map((s) => ({ value: s, label: `${s}x` }))} />
          <Pills label="Taps per person" value={settings.taps} onValueChange={(taps) => onChange({ taps })} options={tapChoices.map((t) => ({ value: t, label: t }))} />
          <Switch label="Pause friends" checked={settings.paused} onCheckedChange={(paused) => onChange({ paused })} />
        </Group>
        <Group title="Performance">
          <dl className="grid grid-cols-[1fr_auto] gap-x-3 px-1 leading-relaxed tabular-nums [&>dd]:text-right [&>dd]:font-bold">
            <dt>Frames per second</dt><dd data-party="fps">{report.fps.toFixed(0)}</dd>
            <dt>95% of frames under</dt><dd>{ms(report.p95)}</dd>
            <dt>Slowest frame</dt><dd>{ms(report.slowest)}</dd>
            <dt>People on screen</dt><dd>{report.drawn} of {report.people}</dd>
            <dt>Quality now</dt><dd>{steps[report.step]}</dd>
          </dl>
          <Pills<QualityMode> label="Quality" value={settings.quality} onValueChange={(quality) => onChange({ quality })} options={[{ value: "auto", label: "Auto" }, { value: "high", label: "High" }, { value: "low", label: "Low" }]} />
          <div className="flex gap-1.5">
            {act("Measure again", () => engine.clearTimes())}
            {act("Copy report", () => void copy(words(engine.report())).then((done) => toast.show(done ? { title: "Report copied", tone: "success" } : { title: "Could not copy", text: "Take a screenshot instead", tone: "danger" })))}
          </div>
        </Group>
        <Button variant="ink" fullWidth onClick={onHide}>Hide for presenting</Button>
        <p className="px-2 pb-1 text-ink-soft">D opens this menu. H hides it, also the button. Add ?present=1 to the address to start hidden.</p>
      </div>
    </Panel>
  );
}
