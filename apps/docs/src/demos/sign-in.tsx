"use client";
import { Button, ButtonLink, cn, LockIcon, PasswordInput, Scene, SpeechBubble, Tab, Tabs, TabsList, TabsPanel, TextInput, useSound, UserIcon } from "@jiab-ui/react";
import { MailColorIcon } from "@jiab-ui/react/icons";
import { useRef, useState, type FormEvent } from "react";
import { Art } from "@/components/art";
import { DemoLink } from "@/components/demo-link";

const says = {
  watching: "Knock, knock! Who is it?",
  hiding: "I am not looking.",
  peeking: "Just a little peek.",
  opening: "One moment!",
  mailed: "Check your mail!",
  happy: "It is you! Come in.",
};

type Mood = keyof typeof says;

const friends = [<Art name="elephant" key="elephant" />, <Art name="otter" key="otter" />, <Art name="duck" key="duck" />, <Art name="kitty" key="kitty" />, <Art name="gecko" key="gecko" />, <Art name="buffalo" key="buffalo" />];

const layer = "absolute inset-0 w-full moving:transition-[translate,rotate,scale] moving:duration-500 moving:ease-squish";

/** Sits behind the edge of the form. It hides in its egg while you type your password. */
function DoorChick({ mood }: { mood: Mood }) {
  const inside = mood === "hiding" || mood === "opening";
  const peeking = mood === "peeking";
  return (
    <span className="relative block aspect-[420/470] w-32 sm:w-36">
      <Art name="chick" eager className={cn(layer, "origin-[50%_92%]", inside ? "scale-64" : peeking ? "-translate-y-[12%] scale-78" : "-translate-y-[10%]")} />
      <Art name="egg-top" eager className={cn(layer, !inside && (peeking ? "translate-x-[2%] -translate-y-[34%] rotate-6" : "translate-x-[5%] -translate-y-[41%] scale-64 rotate-12"))} />
      <Art name="egg-bottom" eager className={layer} />
    </span>
  );
}

function AccountForm({ isNew = false, email, onEmail, busy, onMood, onMail, onSend }: { isNew?: boolean; email: string; onEmail: (email: string) => void; busy: boolean; onMood: (mood: Mood) => void; onMail: () => void; onSend: (name: string) => void }) {
  const play = useSound();
  const form = useRef<HTMLFormElement>(null);
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [shown, setShown] = useState(false);
  // what they have been in, so nothing is wrong before they had a chance to write it
  const [left, setLeft] = useState<string[]>([]);
  const errors = {
    name: isNew && !name.trim() && "What do your friends call you?",
    email: !/^\S+@\S+\.\S+$/.test(email) && "Write it like mali@example.com.",
    password: isNew ? password.length < 8 && `${8 - password.length} more, then it is long enough.` : !password && "Type your password.",
  };
  const show = (field: keyof typeof errors) => left.includes(field) && errors[field];
  const leave = (field: string, value: string) => value && setLeft((all) => [...all, field]);

  const isWrong = (fields: (keyof typeof errors)[]) => {
    const wrong = fields.find((field) => errors[field]);
    if (!wrong) return false;
    setLeft((all) => [...all, ...fields]);
    play("no");
    form.current?.querySelector<HTMLElement>(`[name=${wrong}]`)?.focus();
    return true;
  };
  const send = (event: FormEvent) => {
    event.preventDefault();
    if (!isWrong(["name", "email", "password"])) onSend(name.trim() || email.split("@")[0]!);
  };

  return (
    <form ref={form} noValidate onSubmit={send} className="grid gap-4.5">
      <h1 className="text-[2rem] leading-tight font-bold">{isNew ? "Make your nest" : "Welcome back"}</h1>
      {isNew && <TextInput name="name" label="Your name" icon={<UserIcon />} value={name} onValueChange={setName} onBlur={() => leave("name", name)} error={show("name")} autoComplete="nickname" />}
      <TextInput name="email" type="email" label="Email" icon={<MailColorIcon />} value={email} onValueChange={onEmail} onBlur={() => leave("email", email)} error={show("email")} autoComplete="email" />
      <div
        onFocus={() => onMood(shown ? "peeking" : "hiding")}
        onBlur={(event) => !event.currentTarget.contains(event.relatedTarget) && onMood("watching")}
      >
        <PasswordInput
          name="password"
          label="Password"
          icon={<LockIcon />}
          hint={isNew ? "8 letters or more. Three words are easy to remember." : undefined}
          success={isNew && !errors.password && "Long enough. Nice one!"}
          value={password}
          onValueChange={setPassword}
          onBlur={() => leave("password", password)}
          shown={shown}
          onShownChange={(on) => {
            setShown(on);
            onMood(on ? "peeking" : "hiding");
          }}
          error={show("password")}
          autoComplete={isNew ? "new-password" : "current-password"}
        />
      </div>
      <Button type="submit" size="lg" fullWidth sound={false} loading={busy} className="mt-1">{isNew ? "Make my nest" : "Sign in"}</Button>
      {!isNew && <Button variant="link" className="justify-self-center" onClick={() => !isWrong(["email"]) && onMail()}>Forgot it? Email me a link</Button>}
    </form>
  );
}

/** So that a screen reader goes on with the new words. */
const focusIt = (heading: HTMLElement | null) => heading?.focus();

const title = "text-[2rem] leading-tight font-bold text-balance wrap-anywhere outline-none";

export function SignIn() {
  const [mood, setMood] = useState<Mood>("watching");
  const [tab, setTab] = useState("back");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const form = { email, onEmail: setEmail, busy: mood === "opening", onMood: setMood, onMail: () => setMood("mailed") };

  const open = (who: string) => {
    setName(who);
    setMood("opening");
    // ask your server here
    setTimeout(() => setMood("happy"), 1800);
  };

  return (
    <Scene
      flags
      className="flex min-h-dvh flex-col px-3 pt-3 pb-14 sm:px-6 sm:pt-5"
      standing={mood === "happy" && friends.map((friend, i) => (
        // your friends come out from behind the hill, and leave room for the form
        <span key={i} className={cn("w-32 max-lg:hidden moving:animate-arrive *:w-full", i === 3 && "ml-[30rem]", (i === 0 || i === 5) && "max-xl:hidden")} style={{ animationDelay: `${i * 90}ms` }}>{friend}</span>
      ))}
    >
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-1 sm:px-4">
        <span className="flex items-center gap-2.5 text-title font-bold"><Art name="egg-whole" eager className="h-11 w-auto" />Party Nest</span>
        <ButtonLink size="sm" variant="quiet" render={<DemoLink href="/screens/prices" />}>See prices</ButtonLink>
      </header>
      <main className="mx-auto my-auto w-full max-w-md pt-16">
        <SpeechBubble art={<DoorChick mood={mood} />} className="-mb-5 ml-5 gap-5!">{says[mood]}</SpeechBubble>
        {mood === "happy" || mood === "mailed" ? (
          <div className="surface-panel relative raised rounded-[1.625rem] p-6 sm:p-7">
            {mood === "happy" ? (
              <>
                <h1 ref={focusIt} tabIndex={-1} className={title}>Hello, {name}!</h1>
                <p className="mt-2 mb-6 text-lead text-pretty">Your gift swap is on Friday, and two friends have not answered yet.</p>
                <ButtonLink size="lg" fullWidth render={<DemoLink href="/screens/dashboard" />}>Go to the party</ButtonLink>
              </>
            ) : (
              <>
                <h1 ref={focusIt} tabIndex={-1} className={title}>Look in your inbox</h1>
                <p className="mt-2 mb-6 text-lead text-pretty">We sent a link to <b className="wrap-anywhere">{email}</b>. It opens the door for 15 minutes.</p>
                <Button size="lg" fullWidth variant="quiet" onClick={() => setMood("watching")}>Use my password instead</Button>
              </>
            )}
          </div>
        ) : (
          <Tabs value={tab} onValueChange={setTab} className="relative">
            <TabsList aria-label="Account">
              <Tab value="back">Sign in</Tab>
              <Tab value="new">I am new</Tab>
            </TabsList>
            <TabsPanel value="back" className="pt-5"><AccountForm {...form} onSend={open} /></TabsPanel>
            <TabsPanel value="new" className="pt-5"><AccountForm isNew {...form} onSend={open} /></TabsPanel>
          </Tabs>
        )}
      </main>
    </Scene>
  );
}
