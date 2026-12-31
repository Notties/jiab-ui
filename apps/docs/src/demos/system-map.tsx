"use client";
import { SystemMap, type MapLink, type MapPart } from "@jiab-ui/react";
import { BasketColorIcon, BranchColorIcon, BrowserColorIcon, BugColorIcon, CardColorIcon, ChipColorIcon, CodeColorIcon, CoffeeColorIcon, CoinColorIcon, DatabaseColorIcon, EyeColorIcon, GlobeColorIcon, MailColorIcon, PhoneColorIcon, PlugColorIcon, QueueColorIcon, RobotColorIcon, RocketColorIcon, ServerColorIcon, ShieldColorIcon, SignpostColorIcon, UserColorIcon, WalletColorIcon } from "@jiab-ui/react/icons";

const small: MapPart[] = [
  { id: "web", name: "Web app", kind: "Client", icon: <BrowserColorIcon />, text: "What people see. It never talks to a database by itself." },
  { id: "orders", name: "Orders", kind: "Service", icon: <ServerColorIcon />, text: "Takes an order, checks it and keeps it." },
  { id: "db", name: "Orders DB", kind: "Database", icon: <DatabaseColorIcon />, text: "Every order there ever was. Only Orders writes to it." },
  { id: "queue", name: "Mail queue", kind: "Queue", icon: <QueueColorIcon />, text: "Things to do later stand in line here, so nobody has to wait for them." },
];
const smallLinks: MapLink[] = [
  { from: "web", to: "orders" },
  { from: "orders", to: "web" },
  { from: "orders", to: "db" },
  { from: "orders", to: "queue", later: true },
];

export function Basic() {
  return (
    <SystemMap
      label="How an order travels"
      parts={small}
      links={smallLinks}
      steps={[
        { title: "Somebody presses Buy", text: "The web app sends the basket to Orders.", along: ["web", "orders"] },
        { title: "Orders saves it first", text: "Now it cannot get lost anymore, whatever happens next.", along: ["orders", "db"] },
        { title: "A mail gets in line", text: "It goes out later. Nobody has to wait for it.", along: ["orders", "queue"] },
        { title: "Thank you!", text: "The web app shows that it worked.", along: ["orders", "web"] },
      ]}
    >
      Press play to follow one order, or press a card to read what it does.
    </SystemMap>
  );
}

const parts: MapPart[] = [
  { id: "web", name: "Web app", kind: "Client", icon: <BrowserColorIcon />, text: "What people see. It never talks to a database by itself." },
  { id: "gate", name: "API gateway", kind: "Gateway", icon: <SignpostColorIcon />, text: "The one door to everything behind it. It checks who is there and shows the way." },
  { id: "accounts", name: "Accounts", kind: "Service", group: "services", icon: <ShieldColorIcon />, text: "Knows who somebody is, and what they may do." },
  { id: "orders", name: "Orders", kind: "Service", group: "services", icon: <ServerColorIcon />, text: "Takes an order, checks it and keeps it." },
  { id: "payments", name: "Payments", kind: "Service", group: "services", icon: <WalletColorIcon />, text: "Talks to the bank, and to nobody else." },
  { id: "db", name: "Orders DB", kind: "Database", icon: <DatabaseColorIcon />, text: "Every order there ever was. Only Orders writes to it." },
  { id: "queue", name: "Mail queue", kind: "Queue", icon: <QueueColorIcon />, text: "Things to do later stand in line here, so nobody has to wait for them." },
  { id: "mail", name: "Mail sender", kind: "Worker", icon: <MailColorIcon />, text: "Takes one after the other out of the queue, and tries again when it fails." },
];

const links: MapLink[] = [
  { from: "web", to: "gate" },
  { from: "gate", to: "accounts" },
  { from: "gate", to: "orders" },
  { from: "gate", to: "payments" },
  { from: "orders", to: "db" },
  { from: "orders", to: "queue" },
  { from: "queue", to: "mail", later: true },
];

export function Bigger() {
  return (
    <SystemMap
      label="The whole shop"
      direction="right"
      parts={parts}
      links={links}
      groups={[{ id: "services", name: "Services" }]}
      steps={[
        { title: "Somebody presses Buy", text: "The web app sends the basket to the gateway.", along: ["web", "gate"] },
        { title: "The gateway knows the way", text: "It passes the basket on to Orders.", along: ["gate", "orders"] },
        { title: "Orders saves it first", text: "Now it cannot get lost anymore, whatever happens next.", along: ["orders", "db"] },
        { title: "A mail gets in line", text: "Nobody waits for it. The order is already done.", along: ["orders", "queue"] },
        { title: "The mail goes out", text: "A moment later, when the mail sender has time.", along: ["queue", "mail"] },
      ]}
    >
      Press play to follow one order, or press a card to read what it does.
    </SystemMap>
  );
}

const shopParts: MapPart[] = [
  { id: "web", name: "Web app", kind: "Client", icon: <BrowserColorIcon /> },
  { id: "orders", name: "Orders", kind: "Service", icon: <ServerColorIcon /> },
  { id: "bank", name: "The bank", kind: "Outside", icon: <CardColorIcon /> },
];
const shopLinks: MapLink[] = [
  { from: "web", to: "orders", text: "New order" },
  { from: "orders", to: "web", text: "Answer" },
  { from: "orders", to: "bank", text: "Take 12.50" },
];

export function CanFail() {
  return (
    <SystemMap
      label="Paying for an order"
      parts={shopParts}
      links={shopLinks}
      steps={[
        { title: "Somebody presses Buy", text: "The basket goes to Orders.", along: ["web", "orders"] },
        {
          title: "The bank says yes",
          text: "The money is on its way.",
          along: ["orders", "bank"],
          otherwise: [
            { title: "The bank does not answer", text: "Orders waits three seconds, and not longer.", along: ["orders", "bank"], fail: true },
            { title: "Sorry, try again", text: "The basket is still there. Nothing was paid.", along: ["orders", "web"] },
          ],
        },
        { title: "Thank you!", text: "The web app shows that it worked.", along: ["orders", "web"] },
      ]}
    >
      In step 2, choose what happens.
    </SystemMap>
  );
}

const big: MapPart[] = [
  { id: "web", name: "Web app", kind: "Client", icon: <BrowserColorIcon /> },
  {
    id: "orders",
    name: "Orders",
    kind: "Service",
    icon: <ServerColorIcon />,
    text: "Every order comes in at the door, and is checked before it is kept.",
    inside: {
      parts: [
        { id: "door", name: "Door", kind: "API", icon: <PlugColorIcon /> },
        { id: "rules", name: "Rules", kind: "Code", icon: <CodeColorIcon /> },
        { id: "db", name: "Orders DB", kind: "Database", icon: <DatabaseColorIcon /> },
      ],
      links: [{ from: "door", to: "rules" }, { from: "rules", to: "db" }],
      steps: [
        { title: "It comes in", text: "Is somebody signed in?", along: ["door", "rules"] },
        { title: "It is checked and kept", text: "Is all of it still there?", along: ["rules", "db"] },
      ],
    },
  },
  { id: "mail", name: "Mail sender", kind: "Worker", icon: <MailColorIcon />, count: 3 },
];
const bigLinks: MapLink[] = [{ from: "web", to: "orders" }, { from: "orders", to: "mail", later: true }];

export function LookInside() {
  return <SystemMap label="The shop" parts={big} links={bigLinks}>Press Orders to look inside.</SystemMap>;
}

const pipeline: MapPart[] = [
  { id: "push", name: "Push", icon: <BranchColorIcon /> },
  { id: "test", name: "Tests", icon: <BugColorIcon />, group: "checks" },
  { id: "look", name: "Review", icon: <EyeColorIcon />, group: "checks" },
  { id: "live", name: "Live", icon: <RocketColorIcon /> },
];
const pipelineLinks: MapLink[] = [
  { from: "push", to: "test", text: "Every time" },
  { from: "push", to: "look", text: "New code" },
  { from: "test", to: "live", text: "All green" },
  { from: "look", to: "live", text: "Yes" },
];

export function GoingDown() {
  return <SystemMap label="From code to live" direction="down" parts={pipeline} links={pipelineLinks} groups={[{ id: "checks", name: "Checks" }]} />;
}

const app: MapPart[] = [
  { id: "phone", name: "Phone app", icon: <PhoneColorIcon /> },
  { id: "api", name: "API", icon: <PlugColorIcon /> },
  { id: "cache", name: "Cache", icon: <ChipColorIcon /> },
  { id: "db", name: "Database", icon: <DatabaseColorIcon /> },
];
const appLinks: MapLink[] = [{ from: "phone", to: "api" }, { from: "api", to: "cache" }, { from: "api", to: "db" }];

export function Simple() {
  return <SystemMap label="A small app" parts={app} links={appLinks} />;
}

const busy: MapPart[] = [
  { id: "cdn", name: "CDN", kind: "Near you", icon: <GlobeColorIcon />, at: [0, 0.5] },
  { id: "one", name: "Server 1", kind: "Server", icon: <ServerColorIcon />, at: [1, 0] },
  { id: "two", name: "Server 2", kind: "Server", icon: <ServerColorIcon />, at: [1, 1], status: "slow", text: "It answers, but it takes three seconds. Look at its memory first." },
  { id: "main", name: "Main database", kind: "Database", icon: <DatabaseColorIcon />, at: [2, 0] },
  { id: "copy", name: "Copy", kind: "Database", icon: <DatabaseColorIcon tone="steel" />, at: [2, 1], status: "down", text: "Down since 9:40. The main database does all the work until it is back." },
];
const busyLinks: MapLink[] = [{ from: "cdn", to: "one" }, { from: "cdn", to: "two" }, { from: "one", to: "main" }, { from: "two", to: "main" }, { from: "main", to: "copy", later: true }];

export function Trouble() {
  return (
    <SystemMap label="This morning at 10" parts={busy} links={busyLinks} guide={<RobotColorIcon look="sticker" />}>
      Two of them need help. Press them to see why.
    </SystemMap>
  );
}

const coffee: MapPart[] = [
  { id: "guest", name: "ลูกค้า", icon: <UserColorIcon /> },
  { id: "order", name: "รับออเดอร์", kind: "หน้าร้าน", icon: <BasketColorIcon /> },
  { id: "pay", name: "จ่ายเงิน", kind: "หน้าร้าน", icon: <CoinColorIcon /> },
  { id: "make", name: "ชงกาแฟ", kind: "หลังร้าน", icon: <CoffeeColorIcon /> },
];
const coffeeLinks: MapLink[] = [{ from: "guest", to: "order" }, { from: "order", to: "pay" }, { from: "order", to: "make" }];

export function InThai() {
  return (
    <SystemMap
      label="กาแฟหนึ่งแก้วมาได้ยังไง"
      parts={coffee}
      links={coffeeLinks}
      steps={[
        { title: "ลูกค้าสั่งกาแฟ", text: "พนักงานจดชื่อกับเมนูไว้", along: ["guest", "order"] },
        { title: "จ่ายเงินก่อน", text: "จ่ายเสร็จแล้วได้บัตรคิว", along: ["order", "pay"] },
        { title: "ชงให้ที่หลังร้าน", text: "ชงเสร็จแล้วเรียกตามชื่อที่จดไว้", along: ["order", "make"] },
        { title: "กาแฟถึงมือลูกค้า", text: "ร้อน ๆ หอม ๆ พร้อมดื่ม", along: ["make", "order", "guest"] },
      ]}
      labels={{ play: "เล่น", pause: "หยุดก่อน", back: "ย้อนกลับ", next: "ขั้นต่อไป", step: (n, total) => `ขั้นที่ ${n} จาก ${total}`, goesTo: (names) => `ไปต่อที่ ${names}` }}
    >
      กดเล่นเพื่อดูทีละขั้น
    </SystemMap>
  );
}
