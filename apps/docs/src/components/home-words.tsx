import { colorIconGroups } from "@jiab-ui/react/icons";
import type { ReactNode } from "react";
import { componentCount } from "@/docs/site";

export const iconCount = Object.values(colorIconGroups).flat().length;

const en = {
  other: { lang: "th", href: "/th", name: "ภาษาไทย" },
  lead: "Warm, round React components for websites, small games and parties.",
  start: "Get started",
  see: "See components",
  source: "Open source on GitHub, MIT license",
  play: { title: "Go on, press something", text: "These are the real components, and the party in the picture listens to them." },
  inside: `${componentCount} components, ${iconCount} color icons`,
  count: (n: number) => `${n} components`,
  countIcons: (n: number) => `${n} icons`,
  open: (name: string) => `Open ${name}`,
  sets: {
    basics: { title: "Basics", text: "Buttons, tabs, cards, dialogs and toasts." },
    forms: { title: "Forms", text: "Names, codes, dates, guest lists and choices." },
    web: { title: "Web", text: "Nav bars, menus, tables, banners and footers." },
    party: { title: "Party", text: "Tickets, name rollers and confetti for a draw." },
    game: { title: "Game", text: "Hearts, levels, bags, quests and winners." },
    diagrams: { title: "Diagrams", text: "Maps, flows and tables that explain themselves." },
  },
  icons: { title: "Icons", text: "Color icons that match the buttons, in three looks." },
  themes: { title: "Nine themes", link: "one attribute", text: (link: ReactNode): ReactNode => <>Press one and the whole page follows. In your app it is {link}.</> },
  everybody: {
    title: "Works for everybody",
    link: "Accessibility",
    text: (link: ReactNode): ReactNode => <>Every component page says how. The rules are in {link}.</>,
    rows: {
      keyboard: { title: "Keyboard", text: "No mouse needed." },
      reader: { title: "Screen reader", text: "You know what is read out." },
      touch: { title: "Touch", text: "At least 44 px, for any thumb." },
    },
  },
  examples: {
    title: "Real examples",
    text: "Built from the same pieces. Open one and try it.",
    island: { title: "Party island", text: "Walk around with up to 150 friends, hunt boxes and open the big prize together.", visit: "Visit the island" },
    rows: {
      cozyParty: { title: "Cozy Party", text: "Wrap a gift, and let the popcorn pick at the campfire." },
      fruitShop: { title: "Fruit shop", text: "A small shop made of the web pieces." },
      giftDraw: { title: "Gift draw", text: "A party for six, with two big prizes." },
      pages: { title: "Ready-made pages", text: "Sign in, prices, a profile and a dashboard." },
    },
  },
  crowd: "Friends to say hello to",
  footer: {
    name: <>Jiab (<span lang="th">เจี๊ยบ</span>) is the sound a chick makes in Thai.</> as ReactNode,
    end: (license: (words: string) => ReactNode, github: ReactNode): ReactNode => <>Open source, under the {license("MIT license")}. The code is on {github}.</>,
    docs: "Docs",
    library: "Library",
    examples: "Examples",
    installation: "Installation",
    theming: "Theming",
    colors: "Colors",
    components: "Components",
    colorIcons: "Color icons",
    lineIcons: "Line icons",
  },
};

const th: typeof en = {
  other: { lang: "en", href: "/", name: "English" },
  lead: "คอมโพเนนต์ React กลมมน อบอุ่น สำหรับเว็บ เกมเล็ก ๆ และงานปาร์ตี้",
  start: "เริ่มใช้งาน",
  see: "ดูคอมโพเนนต์",
  source: "โอเพนซอร์สบน GitHub ใช้ฟรีแบบ MIT",
  play: { title: "ลองกดเล่นดูสิ", text: "ทั้งหมดนี้คือคอมโพเนนต์จริง กดแล้วปาร์ตี้ในรูปจะเปลี่ยนตาม" },
  inside: `คอมโพเนนต์ ${componentCount} ตัว ไอคอนสี ${iconCount} แบบ`,
  count: (n) => `${n} คอมโพเนนต์`,
  countIcons: (n) => `${n} ไอคอน`,
  open: (name) => `ดู${name}`,
  sets: {
    basics: { title: "พื้นฐาน", text: "ปุ่ม แท็บ การ์ด กล่องข้อความ และการแจ้งเตือน" },
    forms: { title: "ฟอร์ม", text: "ช่องกรอกชื่อ รหัส วันที่ รายชื่อแขก และตัวเลือก" },
    web: { title: "เว็บ", text: "แถบนำทาง เมนู ตาราง แบนเนอร์ และท้ายเว็บ" },
    party: { title: "ปาร์ตี้", text: "ตั๋ว วงล้อชื่อ และกระดาษสีสำหรับงานจับของขวัญ" },
    game: { title: "เกม", text: "หัวใจ เลเวล กระเป๋า ภารกิจ และตารางอันดับ" },
    diagrams: { title: "ไดอะแกรม", text: "แผนผังระบบ โฟลว์ชาร์ต และตารางที่อธิบายตัวเองได้" },
  },
  icons: { title: "ไอคอน", text: "ไอคอนสีที่เข้ากับปุ่ม เลือกได้สามแบบ" },
  themes: { title: "ธีมสีเก้าแบบ", link: "attribute เดียว", text: (link) => <>กดเลือกแล้วทั้งหน้าจะเปลี่ยนตาม ในแอปของคุณใช้แค่ {link}</> },
  everybody: {
    title: "ใช้ได้ทุกคน",
    link: "การเข้าถึง",
    text: (link) => <>หน้าของแต่ละคอมโพเนนต์บอกไว้ว่าใช้ยังไง ส่วนหลักการอยู่ในหน้า{link}</>,
    rows: {
      keyboard: { title: "คีย์บอร์ด", text: "ไม่ต้องใช้เมาส์ก็ได้" },
      reader: { title: "โปรแกรมอ่านหน้าจอ", text: "บอกไว้ว่าจะได้ยินอะไร" },
      touch: { title: "จอสัมผัส", text: "ปุ่มใหญ่อย่างน้อย 44 px กดง่ายทุกนิ้ว" },
    },
  },
  examples: {
    title: "ตัวอย่างใช้งานจริง",
    text: "ประกอบจากคอมโพเนนต์ชุดเดียวกัน เปิดลองเล่นได้เลย",
    island: { title: "เกาะปาร์ตี้", text: "เดินเล่นกับเพื่อนได้ถึง 150 คน ตามหากล่อง แล้วเปิดรางวัลใหญ่ด้วยกัน", visit: "ไปที่เกาะ" },
    rows: {
      cozyParty: { title: "Cozy Party", text: "ห่อของขวัญ แล้วให้ป๊อปคอร์นเลือกคนที่กองไฟ" },
      fruitShop: { title: "ร้านผลไม้", text: "ร้านเล็ก ๆ ที่ทำจากชุดเว็บ" },
      giftDraw: { title: "จับของขวัญ", text: "ปาร์ตี้หกคน กับรางวัลใหญ่สองชิ้น" },
      pages: { title: "หน้าสำเร็จรูป", text: "เข้าสู่ระบบ ราคา โปรไฟล์ และแดชบอร์ด" },
    },
  },
  crowd: "เพื่อน ๆ ที่ทักทายได้",
  footer: {
    name: "Jiab มาจากคำว่า เจี๊ยบ เสียงร้องของลูกเจี๊ยบ",
    end: (license, github) => <>โอเพนซอร์สภายใต้{license("สัญญาอนุญาต MIT")} ดูโค้ดได้ที่ {github}</>,
    docs: "เอกสาร",
    library: "ไลบรารี",
    examples: "ตัวอย่าง",
    installation: "ติดตั้ง",
    theming: "ปรับธีม",
    colors: "สี",
    components: "คอมโพเนนต์",
    colorIcons: "ไอคอนสี",
    lineIcons: "ไอคอนเส้น",
  },
};

export const homeWords = { en, th };
