import { Avatar, cn, langOf, NameRoller, StageCard } from "@jiab-ui/react";
import { Fragment, type ReactNode, type Ref } from "react";
import { Art } from "@/components/art";
import { Hills } from "@/components/hills";
import { colorOf, type Member } from "@/party/cast";
import { calledUp, guestWords, hostWords, inRoller, rolled, stage, type Show } from "@/party/show";
import type { PartyControls } from "./use-party";

/** Sky and hills behind a phone screen. */
export function Scene({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={cn("surface-sky relative isolate overflow-hidden", className)}>
      <Hills className="-z-1 h-[36%]" />
      {children}
    </div>
  );
}

/** One phone screen: a column that fills the height. It scrolls only when large text needs the room. */
export const Screen = ({ children }: { children: ReactNode }) => (
  <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">{children}</div>
);

export const Face = ({ member, className }: { member: Member; className?: string }) => (
  <Avatar color={colorOf(member.friend)} className={className}><Art name={member.friend} eager /></Avatar>
);

/** Text with names in it. Thai names get the Thai voice. */
export function Named({ text }: { text: string }) {
  return text.split(/([\u0E00-\u0E7F]+)/).map((part, i) => <Fragment key={i}>{langOf(part) ? <span lang="th">{part}</span> : part}</Fragment>);
}

export type HeadingTag = "h2" | "h4";

export function Heading({ as: As, ref, className, children }: { as: HeadingTag; ref?: Ref<HTMLHeadingElement>; className?: string; children: string }) {
  return <As ref={ref} tabIndex={-1} className={cn("text-[1.75rem] leading-[1.35] font-bold text-balance outline-none", className)}><span><Named text={children} /></span></As>;
}

const person = (m: Member) => ({ name: m.name, color: colorOf(m.friend), art: <Art name={m.friend} eager /> });

export function Stage({ show, className }: { show: Show; className?: string }) {
  const on = stage(show);
  if (!on) return null;
  return <StageCard className={className} drawer={person(on.drawer)} owner={on.owner && person(on.owner)} number={on.number} shaking={show.step === "shake"} art={<Art name={on.number ? "gift-numbered" : "jar"} eager />} />;
}

/** Quiet on the second phone, or two of them would tick at once. */
export function Roller({ party: { show, send }, quiet }: { party: PartyControls; quiet?: boolean }) {
  const { step } = show;
  return <NameRoller names={inRoller(show).map((m) => m.name)} winner={rolled(show)?.name} rolling={step === "roll" || step === "prizeRoll"} onDone={() => send({ type: "beat", step })} announce={false} sound={!quiet} className="[@media(max-height:700px)]:[--row:3.875rem]" />;
}

/** Says every step once, for the phone you are looking at. */
export function Announcer({ show, view }: { show: Show; view: "guest" | "host" }) {
  const { title, text } = view === "host" ? hostWords(show) : guestWords(show);
  // your own press already moves you to the new heading
  const known = show.step === "lobby" || show.joining !== "in" || (view === "guest" && show.step === "shake" && title === "Shaking...");
  const urgent = view === "guest" && calledUp(show);
  const line = known ? "" : view === "host" ? title : `${title}${/[.!?]$/.test(title) ? "" : "."} ${text}`;
  return (
    <div className="sr-only">
      <p aria-live="polite">{urgent ? "" : line}</p>
      <p aria-live="assertive">{urgent ? line : ""}</p>
    </div>
  );
}
