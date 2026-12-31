"use client";
import { Button, cn, DialogueBox, Hearts, Inventory, Leaderboard, LevelBar, QuestList, ResultCard, Scene, useSound, type InventoryItem } from "@jiab-ui/react";
import { CoinColorIcon, HeartColorIcon, MangoColorIcon, StarColorIcon } from "@jiab-ui/react/icons";
import { useState } from "react";
import { Art } from "@/components/art";

type Thing = "mango" | "chili" | "coconut" | "coin";
interface Bush {
  id: number;
  hides: Thing;
  open: boolean;
}

const finds = {
  mango: { name: "Mango", xp: 40, say: (left: number) => (left ? `A ripe one! ${left === 1 ? "One more" : "Two more"}, and the sticky rice is ready.` : "That was the last one!"), what: "Nak needs three of them." },
  chili: { name: "Chili", xp: 0, say: () => "Ouch, a chili! That cost you a heart.", what: "Too hot to eat." },
  coconut: { name: "Coconut", xp: 10, say: () => "A coconut! Drink it from your bag when you need a heart.", what: "Gives one heart back." },
  coin: { name: "Lucky coin", xp: 10, say: () => "Somebody lost a coin here. Finders, keepers.", what: "Nice and shiny." },
} as const;

const hidden: Thing[] = ["mango", "chili", "coin", "mango", "coconut", "chili", "mango", "chili"];
const needed = (level: number) => 60 + level * 20;
const start = { hearts: 3, level: 4, xp: 60, bag: [] as Thing[], claimed: [] as string[], last: null as Thing | "drink" | null };

export function LittleQuest() {
  const play = useSound();
  const [stage, setStage] = useState<"hello" | "ask" | "look" | "end">("hello");
  const [bushes, setBushes] = useState<Bush[]>(hidden.map((hides, id) => ({ id, hides, open: false })));
  const [game, setGame] = useState(start);
  const { hearts, level, xp, bag, claimed, last } = game;
  const has = (thing: Thing) => bag.filter((one) => one === thing).length;
  const mangoes = has("mango");
  const over = mangoes === 3 || hearts === 0;
  const score = mangoes * 500 + hearts * 300 + has("coin") * 150;

  const earn = (now: typeof start, points: number) => {
    const total = now.xp + points;
    return total >= needed(now.level) ? { ...now, level: now.level + 1, xp: total - needed(now.level) } : { ...now, xp: total };
  };
  const look = (bush: Bush) => {
    play("crack");
    setBushes(bushes.map((one) => (one.id === bush.id ? { ...one, open: true } : one)));
    const after = { ...game, last: bush.hides, hearts: hearts - (bush.hides === "chili" ? 1 : 0), bag: [...bag, bush.hides] };
    setGame(earn(after, finds[bush.hides].xp));
  };
  const again = () => {
    // a new round hides everything somewhere else
    const mixed = hidden.map((hides) => ({ hides, at: Math.random() })).sort((a, b) => a.at - b.at);
    setBushes(mixed.map(({ hides }, id) => ({ id, hides, open: false })));
    setGame({ ...start, level, xp });
    setStage("look");
  };

  const line = {
    hello: "Good morning! I am making mango sticky rice for everybody, but there are no mangoes left.",
    ask: "Three must be hiding in the bushes behind my house. Will you look for them?",
    look: last === null ? "Pick a bush. Watch out for the chilies!" : last === "drink" ? "Aah, better. Where do you look next?" : hearts === 0 ? "Oh no, too many chilies! Sit down and have some water." : finds[last].say(3 - mangoes),
    end: "",
  }[stage];

  const items: InventoryItem[] = (["mango", "coconut", "coin", "chili"] as const).flatMap((thing) =>
    has(thing) ? { id: thing, name: finds[thing].name, art: <Art name={thing} />, count: has(thing), text: finds[thing].what, rarity: thing === "coin" ? "rare" : undefined } : [],
  );
  const quests = [
    { id: "mango", title: "Find three mangoes", art: <Art name="mango" />, value: mangoes, max: 3, reward: { art: <StarColorIcon look="plain" />, text: "60 XP" } },
    { id: "look", title: "Look into four bushes", art: <Bushes className="size-11!" />, value: bushes.filter((bush) => bush.open).length, max: 4, reward: { art: <StarColorIcon look="plain" />, text: "30 XP" } },
  ];

  return (
    <div className="surface-hills min-h-dvh text-ink">
      <Scene flags>
        <div className="mx-auto max-w-5xl px-3 pt-3 sm:px-6 sm:pt-4">
          <header className="surface-panel raised flex flex-wrap items-center justify-between gap-x-8 gap-y-2 rounded-[1.625rem] px-4 py-2.5">
            <h1 className="sr-only">Little quest</h1>
            <LevelBar className="min-w-60 flex-1 basis-60 sm:max-w-sm" label="Mali" level={level} xp={xp} max={needed(level)} />
            <Hearts label="Your hearts" value={hearts} max={3} />
          </header>
        </div>
        {stage === "end" ? (
          <main className="mx-auto grid max-w-5xl items-start justify-items-center gap-8 px-3 pt-36 pb-12 sm:px-6 lg:grid-cols-2">
            <ResultCard
              title={hearts ? "Sticky rice for all!" : "Too hot!"}
              stars={hearts}
              art={hearts ? <Art name="otter" /> : <Art name="otter-blink" />}
              score={score}
              facts={[{ label: "Mangoes", value: mangoes, icon: <MangoColorIcon /> }, { label: "Hearts left", value: hearts, icon: <HeartColorIcon /> }, { label: "Coins", value: has("coin"), icon: <CoinColorIcon /> }]}
              actions={<Button autoFocus onClick={again}>Play again</Button>}
            >
              {!has("chili") ? "Not one chili. How did you do that?" : hearts === 3 ? "Good that there was a coconut." : hearts ? "Keep all three hearts for all three stars." : "A coconut gives you a heart back."}
            </ResultCard>
            <Leaderboard
              className="max-w-md"
              label="Best helpers"
              players={[
                { id: "pomelo", name: "Pomelo", art: <Art name="kitty" />, color: "#86d2c1", score: 2300 },
                { id: "you", name: "Mali", art: <Art name="elephant" />, color: "#86c7ed", score, you: true },
                { id: "jaew", name: "Jaew", art: <Art name="duck" />, color: "#bdb1ee", score: 1850 },
                { id: "tokto", name: "Tokto", art: <Art name="gecko" />, color: "#f8d179", score: 1150 },
              ]}
            />
          </main>
        ) : (
          <main className="mx-auto max-w-5xl px-3 pt-10 pb-7 sm:px-6 sm:pt-16">
            <DialogueBox
              className="mx-auto max-w-3xl"
              name="Nak"
              art={<Art name="otter" eager />}
              text={line}
              choices={stage === "ask" ? [{ value: "yes", label: "Of course!" }, { value: "taste", label: "Only if I can taste it" }] : undefined}
              onChoose={() => setStage("look")}
              nextLabel={over ? "Finish" : "Next"}
              onNext={stage === "hello" ? () => setStage("ask") : over ? () => setStage("end") : undefined}
            />
          </main>
        )}
      </Scene>
      {stage !== "end" && (
        <div className="mx-auto max-w-5xl px-3 pb-12 sm:px-6">
          <ul aria-label="Bushes" className="mx-auto grid max-w-3xl grid-cols-4 gap-x-2 gap-y-3 sm:gap-x-6">
            {bushes.map((bush) => (
              <li key={bush.id} className="grid">
                <button
                  type="button"
                  aria-label={bush.open ? `Bush ${bush.id + 1}, ${finds[bush.hides].name}` : `Look into bush ${bush.id + 1}`}
                  disabled={stage !== "look" || bush.open || over}
                  onClick={() => look(bush)}
                  className="group relative grid cursor-pointer justify-items-center rounded-3xl focus-visible:focus-ring disabled:cursor-default"
                >
                  {bush.open && <span className="absolute -top-2 z-1 w-3/5 max-w-20 moving:animate-pop"><Art name={bush.hides} className="w-full" /></span>}
                  <Bushes className={cn("w-full max-w-36 origin-bottom moving:gentle", bush.open ? "translate-y-1 scale-y-75" : "moving:group-enabled:group-hover:-rotate-3 moving:group-active:scale-90")} />
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-6 grid items-start gap-5 lg:grid-cols-2">
            <QuestList
              label="What to do"
              quests={quests.map((quest) => ({ ...quest, claimed: claimed.includes(quest.id) }))}
              onClaim={(id) => setGame(earn({ ...game, claimed: [...claimed, id] }, id === "mango" ? 60 : 30))}
            />
            <Inventory
              label="Your bag"
              size={4}
              items={items}
              actions={(item) => item.id === "coconut" && (
                <Button
                  size="sm"
                  sound="drip"
                  disabled={hearts === 3 || hearts === 0}
                  onClick={() => setGame({ ...game, hearts: hearts + 1, last: "drink", bag: bag.filter((thing) => thing !== "coconut") })}
                >
                  Drink it
                </Button>
              )}
            >
              {items.length ? "Pick something to see what it does." : "Still empty. What you find comes in here."}
            </Inventory>
          </div>
        </div>
      )}
    </div>
  );
}

const Bushes = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 140 96" aria-hidden="true" className={className}>
    <path d="M14 92C-4 84 0 58 20 56C14 32 40 20 54 32C62 8 98 10 100 36C122 30 134 48 124 62C142 70 140 88 126 92z" className="fill-[color-mix(in_oklab,var(--jiab-hill-4),#14532d_38%)] night:fill-[color-mix(in_oklab,var(--jiab-hill-4),#86c98a_26%)]" />
    <path d="M30 92C18 82 28 66 44 70C46 50 74 46 82 62C98 52 114 66 106 80C112 84 112 90 108 92z" className="fill-[color-mix(in_oklab,var(--jiab-hill-3),#14532d_16%)] night:fill-[color-mix(in_oklab,var(--jiab-hill-3),#86c98a_42%)]" />
    <path d="M36 42c4-6 10-7 15-4M76 26c5-4 11-3 15 2" fill="none" stroke="#fff" strokeOpacity={0.35} strokeWidth={5} strokeLinecap="round" />
  </svg>
);
