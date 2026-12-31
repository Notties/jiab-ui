"use client";
import { Button, HealthBar, Hearts } from "@jiab-ui/react";
import { CookieColorIcon, FlameColorIcon, MangoColorIcon } from "@jiab-ui/react/icons";
import { useState } from "react";

export function Basic() {
  const [hearts, setHearts] = useState(3);
  return (
    <>
      <Hearts label="Your hearts" value={hearts} />
      <div className="flex flex-wrap gap-3">
        <Button size="sm" variant="quiet" sound={false} disabled={hearts === 0} onClick={() => setHearts(hearts - 1)}>Bump into a cactus</Button>
        <Button size="sm" variant="confirm" sound={false} disabled={hearts === 5} onClick={() => setHearts(hearts + 1)}>Eat a mango</Button>
      </div>
    </>
  );
}

export function Bars() {
  const [health, setHealth] = useState(80);
  const [energy, setEnergy] = useState(60);
  return (
    <>
      <HealthBar className="max-w-sm" label="Health" value={health} />
      <HealthBar className="max-w-sm" label="Energy" kind="energy" value={energy} />
      <HealthBar className="max-w-sm" label="Magic" kind="magic" value={8} max={20} />
      <div className="flex flex-wrap gap-3">
        <Button size="sm" variant="quiet" sound={false} disabled={!health} onClick={() => setHealth(Math.max(0, health - 30))}>Fall off a log</Button>
        <Button size="sm" variant="quiet" sound={false} disabled={!energy} onClick={() => setEnergy(Math.max(0, energy - 20))}>Run a little</Button>
        <Button size="sm" variant="confirm" sound={false} onClick={() => { setHealth(100); setEnergy(100); }}>Take a nap</Button>
      </div>
    </>
  );
}

export function Pictures() {
  return (
    <>
      <Hearts label="Mangoes" value={3.5} icon={<MangoColorIcon look="plain" />} />
      <Hearts label="Lives" value={2} max={3} size="lg" />
      <Hearts label="Cookies" value={4} size="sm" icon={<CookieColorIcon look="plain" />} />
    </>
  );
}

export function OneColor() {
  return <HealthBar className="max-w-sm" label="How hot it is" labelHidden value={3} max={5} color="#f68b48" icon={<FlameColorIcon />} valueText="3 chilies" low={0} />;
}
