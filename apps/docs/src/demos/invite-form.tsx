"use client";
import { Button, Card, CardArt, CardNumber, CardText, CardTitle, NameList, PenIcon, Slider, TextInput, useSound, useToast } from "@jiab-ui/react";
import { useRef, useState, type FormEvent } from "react";
import { Art } from "@/components/art";

const baht = (n: number) => `${n.toLocaleString("en-US")} baht`;

export function InviteForm() {
  const toast = useToast();
  const play = useSound();
  const [title, setTitle] = useState("New Year Gift Swap");
  const [people, setPeople] = useState<readonly string[]>(["Ploy", "Fern", "Boonma"]);
  const [budget, setBudget] = useState(300);
  const [tried, setTried] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const titleError = !title.trim() ? "The party needs a name." : undefined;
  const peopleError = !people.length ? "Add at least one friend." : undefined;

  const send = (event: FormEvent) => {
    event.preventDefault();
    setTried(true);
    if (titleError || peopleError) {
      play("no");
      form.current?.querySelector<HTMLElement>(titleError ? "#invite-title" : "#invite-people")?.focus();
      return;
    }
    toast.show({ title: `Sent to ${people.length} friends!`, text: title, art: <Art name="popper" />, sound: "send" });
  };

  return (
    <form ref={form} noValidate onSubmit={send} className="grid grid-cols-1 items-center gap-7 @2xl:grid-cols-[minmax(0,1fr)_18rem]">
      <div className="grid grid-cols-1 gap-5">
        <TextInput id="invite-title" label="Party name" icon={<PenIcon />} value={title} onValueChange={setTitle} autoComplete="off" error={tried ? titleError : undefined} />
        <NameList id="invite-people" label="Friends" value={people} onValueChange={setPeople} max={40} error={tried ? peopleError : undefined} />
        <Slider label="Gift budget" min={100} max={1000} step={50} value={budget} onValueChange={setBudget} format={baht} />
        <div><Button type="submit" size="lg" variant="confirm" sound={false}>Send invites</Button></div>
      </div>
      <Card className="mx-auto w-full max-w-80">
        <CardNumber label={`${people.length} friends`} className="px-4">{people.length} friends</CardNumber>
        <CardArt color="coin" className="flex h-52 items-end justify-center"><Art name="otter" className="mx-0! -mb-6 w-44!" /><Art name="gift" className="mx-0! mb-2 -ml-8! w-26!" /></CardArt>
        <CardTitle className="min-h-12.5 text-title">{title.trim() || "Your party"}</CardTitle>
        <CardText>Draw a name, up to {baht(budget)}</CardText>
      </Card>
    </form>
  );
}
