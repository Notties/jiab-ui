import { cn } from "@jiab-ui/react";
import { ChickColorIcon, CoinColorIcon } from "@jiab-ui/react/icons";
import type { Metadata } from "next";
import Link from "next/link";
import { Art } from "@/components/art";
import { C } from "@/components/code";
import { Doc, Prose } from "@/components/doc";
import { Example } from "@/components/example";
import { SurfaceMixer } from "@/components/surface-mixer";
import { pageAt } from "@/docs/site";

const href = "/docs/surfaces";
export const metadata: Metadata = { title: "Surfaces", description: pageAt(href).page.text };

const box = "grid min-h-24 min-w-36 flex-1 place-items-center rounded-[1.375rem] px-4 text-center font-bold";
const tiles = "grid grid-cols-1 gap-5 min-[24rem]:grid-cols-2 sm:grid-cols-3";
const tile = "grid min-h-22 content-center justify-items-center rounded-[1.375rem] p-3 text-center sm:min-h-30";

const grounds = [
  ["surface-panel", "Panels and dialogs"], ["surface-paper", "Cards, fields and menus"], ["surface-tint", "A part that stands out a little"], ["surface-bold", "The one thing to notice"],
  ["surface-sky", "The top of a page"], ["surface-hills", "The ground below it"], ["surface-night", "An evening scene"],
  ["surface-wood", "A table, a shelf or a stall"], ["surface-cloth", "A picnic, or a menu"], ["surface-curtain", "A stage, before the big moment"],
] as const;
const patterns = [
  ["pattern-dots", "bg-rare", "Gift paper"], ["pattern-stripes", "bg-go", "Awnings and sweets"], ["pattern-checks", "bg-stop", "Cloth and napkins"], ["pattern-lines", "bg-wrap-cream", "Notes and lists"],
  ["pattern-waves", "bg-rare", "Water"], ["pattern-stars", "bg-common", "Night and wishes"], ["pattern-confetti", "bg-special", "A party"], ["pattern-rays", "bg-coin", "Behind a prize"],
] as const;
const edges = [
  ["scalloped", "surface-curtain scalloped rounded-t-[1.375rem]", "Awnings and curtains"], ["torn", "surface-paper torn rounded-t-[1.375rem]", "Receipts and lists"],
  ["stamped", "surface-paper stamped", "Postage stamps"], ["notched", "surface-paper notched rounded-[1.375rem] [--notch:26%]", "Tickets"],
] as const;

const Name = ({ name, use }: { name: string; use: string }) => (
  <>
    <code className="font-mono text-body font-bold">{name}</code>
    <span className="mt-0.5 text-note leading-tight font-semibold text-balance">{use}</span>
  </>
);

export default function SurfacesPage() {
  return (
    <Doc
      href={href}
      art={<Art name="buffalo" eager />}
      sections={[
        {
          id: "solid",
          title: "Things that feel solid",
          text: "Seven utilities make the look. They come with the styles of the library, so you can use them on your own elements.",
          children: (
            <Example code={`<div className="surface-paper key">key</div>
<div className="surface-paper raised">raised</div>
<div className="surface-paper stacked">stacked</div>
<div className="picked">picked</div>
<div className="surface-paper outlined">outlined</div>
<div className="sunken">sunken</div>
<div className="slot">slot</div>`}>
              <div className={cn(box, "surface-paper key")}>key</div>
              <div className={cn(box, "surface-paper raised")}>raised</div>
              <div className={cn(box, "surface-paper mb-5 stacked")}>stacked</div>
              <div className={cn(box, "border-3 picked")}>picked</div>
              <div className={cn(box, "surface-paper outlined")}>outlined</div>
              <div className={cn(box, "sunken")}>sunken</div>
              <div className={cn(box, "slot")}>slot</div>
            </Example>
          ),
        },
        {
          id: "when",
          title: "When to use which",
          children: (
            <Prose>
              <ul>
                <li><C>key</C> is for things you press: a light edge and a solid lip.</li>
                <li><C>springy</C> next to it makes it move: up a little under the pointer, down while you hold it, and back with a spring.</li>
                <li><C>lively</C> is for a button with a picture in it. The picture leans over under the pointer.</li>
                <li><C>gentle</C> is for anything else that answers the pointer. It moves and changes its color calmly, and never bounces.</li>
                <li><C>raised</C> is for panels and cards. It also throws a soft shadow on the ground.</li>
                <li><C>stacked</C> is for a card with more of them underneath, such as tickets that are left.</li>
                <li><C>picked</C> is the chosen one: the brightest, with an edge and lip in the main color.</li>
                <li><C>outlined</C> is for things you type in.</li>
                <li><C>sunken</C> is a tray: something slides, fills up or rests in it.</li>
                <li><C>slot</C> is an empty place that waits for something, such as a file or a guest.</li>
              </ul>
              <p>The lip takes its color from <C>--lip</C> and its size from <C>--lip-size</C>.</p>
            </Prose>
          ),
        },
        {
          id: "grounds",
          title: "Grounds",
          text: "Each one sets the background, the text color and a focus ring that shows on it. They follow the theme, except wood: that is always wood.",
          children: (
            <Example className={tiles} code={`<div className="surface-wood raised rounded-3xl p-6">
  <Card>A card on a table</Card>
</div>`}>
              {grounds.map(([name, use]) => <div key={name} className={cn(tile, name, "border-3 border-edge sm:last:col-span-3")}><Name name={name} use={use} /></div>)}
            </Example>
          ),
        },
        {
          id: "patterns",
          title: "Patterns",
          text: "Put one on any ground, or on any color. It picks its own shade, so the main text stays easy to read. With more contrast the patterns are gone.",
          children: (
            <>
              <Example className={tiles} code={`<div className="bg-coin text-on-tone pattern-rays">Behind a prize</div>
<div className="surface-night pattern-stars">On a ground</div>
<div className="surface-paper pattern-dots [--pattern-size:3rem]">Larger</div>
<div className="bg-main pattern-stripes [--pattern:#fff]">Your own color</div>`}>
                {patterns.map(([name, color, use]) => <div key={name} className={cn(tile, color, name, "key text-on-tone sm:last:col-span-2")}><Name name={name} use={use} /></div>)}
              </Example>
              <Prose>
                <ul>
                  <li><C>--pattern</C> is its color, and <C>--pattern-size</C> makes it larger or smaller.</li>
                  <li><C>--pattern-at</C> is the middle of the rays, such as <C>50% 100%</C>.</li>
                  <li>Small gray text is harder to read on a pattern. Put that on a panel.</li>
                  <li><Link href="/components/card">CardArt</Link> has a <C>pattern</C> prop, so you do not need a class there.</li>
                </ul>
              </Prose>
            </>
          ),
        },
        {
          id: "edges",
          title: "Edges",
          text: "Four ways to cut the edge, like paper. The cut also takes off the shadow, so put the box in another one with the class lifted.",
          children: (
            <Example className="grid grid-cols-1 gap-x-5 gap-y-7 min-[24rem]:grid-cols-2" code={`<div className="lifted">
  <div className="surface-paper torn rounded-t-3xl">Receipts and lists</div>
</div>`}>
              {edges.map(([name, look, use]) => <div key={name} className="lifted"><div className={cn("grid min-h-30 content-center justify-items-center p-3 pb-5 text-center", look)}><Name name={name} use={use} /></div></div>)}
            </Example>
          ),
        },
        { id: "mix", title: "Mix your own", text: "Pick a ground, a pattern and a shape. The code follows.", children: <SurfaceMixer /> },
        {
          id: "together",
          title: "Put together",
          text: "Two small scenes made of nothing but these classes.",
          children: (
            <>
              <Example stack code={`<div className="surface-night pattern-rays raised [--pattern-at:50%_85%] relative h-72 overflow-hidden rounded-3xl">
  <div className="lifted absolute inset-x-0 top-0">
    <div className="surface-curtain scalloped h-16" />
  </div>
  <div className="surface-wood absolute inset-x-0 bottom-0 h-16" />
  <img src="/art/kitty.svg" alt="" className="absolute inset-x-0 bottom-6 mx-auto h-36" />
</div>`}>
                <div aria-hidden="true" className="surface-night relative h-72 overflow-hidden raised rounded-3xl pattern-rays [--pattern-at:50%_85%]">
                  <div className="absolute inset-x-0 top-0 lifted"><div className="surface-curtain h-16 scalloped" /></div>
                  <div className="surface-wood absolute inset-x-0 bottom-0 h-16" />
                  <div className="absolute inset-x-0 bottom-6 flex items-end justify-center gap-1 sm:gap-4"><Art name="duck" className="h-24 w-auto sm:h-28" /><Art name="kitty" className="h-32 w-auto sm:h-36" /><Art name="elephant" className="h-24 w-auto sm:h-28" /></div>
                </div>
              </Example>
              <Example stack>
                <div className="surface-cloth flex flex-wrap items-center justify-center gap-x-8 gap-y-6 raised rounded-3xl px-4 py-8">
                  <div className="-rotate-3 lifted">
                    <div className="surface-paper w-56 rounded-t-2xl px-5 pt-4 pb-8 torn">
                      <p className="text-label font-bold">For the picnic</p>
                      <ul className="text-body leading-8 pattern-lines [--pattern:var(--jiab-panel-deep)]"><li>Mangoes, a whole box</li><li>Coconuts for four</li><li>Chili, only a little</li></ul>
                    </div>
                  </div>
                  <div className="rotate-4 lifted">
                    <div className="surface-paper grid justify-items-center p-3.5 stamped">
                      <span className="grid size-28 place-items-center bg-rare pattern-waves"><ChickColorIcon look="sticker" className="size-22" /></span>
                      <span className="mt-1.5 text-note font-bold">Jiab post</span>
                    </div>
                  </div>
                  <div className="grid justify-items-center gap-2">
                    <div className="grid size-24 place-items-center rounded-full slot text-title font-bold">?</div>
                    <span className="surface-paper rounded-full px-3 py-0.5 text-note font-bold">One more guest</span>
                  </div>

                </div>
              </Example>
              <Prose><p>See the awning and the wooden wall in the <Link href="/examples/fruit-shop">fruit shop</Link>.</p></Prose>
            </>
          ),
        },
        {
          id: "own",
          title: "Your own button",
          text: "Everything you press in this library moves the same way, and yours can too.",
          children: (
            <Example code={`<button className="key springy lively focus-visible:focus-ring flex items-center gap-2 rounded-full bg-coin px-5 py-2.5 font-bold text-on-tone">
  <CoinColorIcon className="size-8" />
  Collect
</button>`}>
              <button type="button" className="flex cursor-pointer key springy lively items-center gap-2 rounded-full bg-coin px-5 py-2.5 text-label font-bold text-on-tone focus-visible:focus-ring">
                <CoinColorIcon className="size-8" />
                Collect
              </button>
            </Example>
          ),
        },
      ]}
    />
  );
}
