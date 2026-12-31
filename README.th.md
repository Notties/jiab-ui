<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/banner-night.webp">
  <img src=".github/assets/banner-day.webp" alt="Jiab UI" width="100%">
</picture>

# Jiab UI

[English](README.md) · ภาษาไทย

ชื่อมาจากเสียงลูกเจี๊ยบ (เจี๊ยบ) และโลโก้ก็เป็นลูกเจี๊ยบ

React component สไตล์เกม cozy ใช้ Next.js, Bun และ Tailwind CSS 4
ตอนนี้มี 84 ตัว (Basics 10, Forms 21, Web 18, Party 16, Game 13, Diagrams 6) ไอคอนสี 166 ตัว กับ 9 ธีม: **Rice paper** (ค่าเริ่มต้น), **Tangerine**, **Strawberry**, **Sunset**, **Matcha**, **Lagoon**, **Blueberry**, **Cocoa** และ **Campfire** (สีของ Cozy Party)

## เริ่มใช้งาน

ต้องมี [Bun](https://bun.sh) 1.4 ขึ้นไป และ Node.js 20.9 ขึ้นไป

```bash
bun install
bun dev
```

แล้วเปิด http://localhost:3000

เปิดจากมือถือ: ต่อ Wi-Fi เดียวกับคอม แล้วเปิดที่อยู่บรรทัด Network ที่ `bun dev` แสดง เช่น http://192.168.x.x:3000

| คำสั่ง | ทำอะไร |
| --- | --- |
| `bun dev` | เปิดเว็บเอกสาร |
| `bun run check` | ตรวจ type, lint, ตาราง props และเทสต์ |
| `bun run build` | build เว็บ |
| `bun run tokens` | สร้าง `themes.css` ใหม่หลังแก้สี |
| `bun run icons` | สร้างไอคอนสีและไฟล์ SVG ใหม่หลังแก้ภาพวาด |
| `bun run art` | สร้างภาพประกอบของเว็บและตัวละครบนเกาะใหม่หลังแก้ภาพวาด |
| `bun run props` | สร้างตาราง props ในเว็บใหม่หลังแก้ props ของ component |
| `bun run share` | วาดรูปที่ขึ้นตอนแชร์ลิงก์และไอคอนแอปใหม่ ต้องมี Chrome ในเครื่อง |

ก่อนเอาเว็บขึ้นจริง ให้บอกที่อยู่เว็บตอน build ด้วย `SITE_URL=https://ที่อยู่เว็บ` เพื่อให้ sitemap และลิงก์ที่แชร์ชี้ถูกที่ ถ้าใช้ Vercel หรือ AWS Amplify จะรู้ที่อยู่เอง ใส่เฉพาะตอนใช้โดเมนของตัวเอง หน้าแรกภาษาไทยอยู่ที่ `/th` ข้อความอยู่ใน `apps/docs/src/components/home-words.tsx`

## โครงสร้าง

```
packages/tokens   สี ธีม และ token ของ Tailwind
packages/ui       ตัว component (ห้าม import next/* ในนี้)
packages/art      ภาพประกอบของเว็บและของเกาะ วาดด้วยเส้นขอบแบบเดียวกับไอคอนสี ไม่ได้อยู่ในตัว library
packages/party-map เกาะเดินเล่น: กติกา เพื่อนจำลอง ตัววาดภาพ และ React ครอบบาง ๆ (ห้าม import next/*)
apps/docs         เว็บเอกสารด้วย Next.js
  src/docs        รายชื่อหน้า (`site.ts`) เนื้อหาของแต่ละ component และตาราง props
  src/demos       ตัวอย่าง ไฟล์ละหนึ่ง component โค้ดที่โชว์ในเว็บตัดมาจากไฟล์นี้
  src/party       กติกาจับของขวัญ ไม่มี React พร้อมเทสต์
  src/screens     หน้าจอเดโม เปิดที่ /examples
```

## เว็บเอกสาร

| ส่วน | มีอะไร |
| --- | --- |
| Get started (`/docs`) | แนะนำ ติดตั้ง ธีม การเข้าถึง และเสียง |
| Foundations | สี ตัวหนังสือ พื้นผิว ไอคอนสี และไอคอนเส้น |
| Components (`/components`) | หน้าละหนึ่งตัว: ตัวอย่าง โค้ด ข้อควรรู้ การเข้าถึง และตาราง props |
| Examples (`/examples`) | ฟอร์มเชิญ ร้านผลไม้ เกม Little quest Cozy Party จับของขวัญ และเกาะเดินเล่น |

กด `/` หรือ Ctrl K จากหน้าไหนก็ได้เพื่อค้นหา แล้วเลือกผลด้วยปุ่มลูกศรกับ Enter ส่วนเมนูข้างแบ่งเป็นกลุ่มที่พับได้ กลุ่มของหน้าที่เปิดอยู่จะกางให้เอง ลิงก์เก่า `/basics`, `/forms`, `/web` และ `/screens` พาไปหน้าใหม่ให้เอง

เพิ่มหน้าของ component ใหม่:

1. เขียนตัวอย่างใน `apps/docs/src/demos/<ชื่อ>.tsx` ฟังก์ชันที่ export คือหนึ่งตัวอย่าง
2. ใส่ชื่อหน้าใน `apps/docs/src/docs/site.ts`
3. ใส่เนื้อหาในไฟล์ของชุด เช่น `apps/docs/src/docs/web.tsx`
4. เขียนคำอธิบายของ props เป็น JSDoc ใน component แล้วรัน `bun run props`

ถ้าลืมข้อไหน `bun run check` จะบอก

## เกาะเดินเล่น (`/party`)

โปรโตไทป์สำหรับนำเสนอ เพื่อนทุกคนจำลองในเครื่อง ไม่มีการส่งข้อมูลออกไปไหน

| เปิดด้วย | ได้อะไร |
| --- | --- |
| `/party` | เริ่มที่หน้าเลือกตัวละคร |
| `/party?present=1` | เข้าเกาะทันที และซ่อนเมนูดีบัก |
| ปุ่ม D | เปิดหรือปิดเมนูดีบัก |
| ปุ่ม H | ซ่อนทุกอย่างของดีบัก กดอีกครั้งเพื่อแสดง |

การสุ่มและผู้ชนะอยู่ใน `packages/party-map/src/local-room.ts` ซึ่งทำตาม interface `RoomSource` ใน `room.ts` ตอนต่อ WebSocket ให้เขียนห้องใหม่ตาม interface เดียวกัน เมนูดีบักใช้คำสั่งเพิ่มของ `LocalRoom` โดยตรง

## ใช้ component

```tsx
import { Button, useToast } from "@jiab-ui/react";

export function DrawButton() {
  const toast = useToast();
  return <Button onClick={() => toast.show({ title: "You drew Mali!" })}>Draw a name</Button>;
}
```

ครอบแอปด้วย `JiabProvider` หนึ่งครั้ง และใส่ `className="jiab"` ที่ `<body>` ดูตัวอย่างเต็มได้ใน `apps/docs/src/app/layout.tsx`

### ชุดสำหรับเว็บ

`NavBar`, `Menu`, `Popover`, `Drawer`, `Breadcrumbs`, `Pagination`, `Banner`, `Accordion`, `Table`, `Scene`, `BarChart`, `LineChart`, `PieChart`, `Carousel`, `Progress`, `Loader`, `Skeleton`, `EmptyState`, `Footer` ดูตัวอย่างและโค้ดที่หน้า `/components`

ตัวที่มีลิงก์รับ `linkAs={Link}` เพื่อใช้ลิงก์ของ Next.js และ `NavBar` กับ `Pagination` ปรับตามความกว้างของตัวเอง ไม่ใช่ของจอ

ใน `Menu` ใช้ `MenuChoice` ให้เลือกหนึ่งอย่าง และ `MenuSwitch` สำหรับเปิดปิด สองตัวนี้กดแล้วเมนูไม่ปิด

### ชุดสำหรับเกม

| ชื่อ | ใช้ทำอะไร |
| --- | --- |
| `Hearts`, `HealthBar` | หัวใจ หรือหลอดพลังชีวิต พลังงาน และเวทมนตร์ |
| `LevelBar` | เลเวลกับแต้มสะสม พอเต็มแล้วดาวจะกระโดดและเริ่มนับใหม่ |
| `Inventory` | กระเป๋าเก็บของ เดินด้วยปุ่มลูกศรได้ทั้งสี่ทิศ |
| `QuestList` | ภารกิจ ทำครบแล้วกดรับรางวัล |
| `DialogueBox` | ตัวละครพูดทีละตัวอักษร และมีคำตอบให้เลือก |
| `Leaderboard` | ตารางอันดับ สามคนแรกยืนบนแท่น |
| `ResultCard` | หน้าสรุปผลตอนจบรอบ |
| `EggMachine` | ตู้ไข่กาชา หมุนลูกบิด ไข่หล่นลงมา แล้วกดเปิด |
| `LuckyWheel` | วงล้อนำโชค หยุดตรงช่องที่เว็บของคุณบอก |
| `ScratchCard` | บัตรขูด ใช้นิ้วหรือเมาส์ขูดฟอยล์ออก |
| `MemoryGame` | เกมเปิดไพ่จับคู่ |
| `CatchGame` | เกมใช้ค้อนของเล่นทุบลูกเจี๊ยบที่โผล่จากหลุม |
| `Dice` | ลูกเต๋า 1 ถึง 6 ลูก |

ตู้ไข่ วงล้อ และลูกเต๋าไม่ได้สุ่มรางวัลเอง (ลูกเต๋าสุ่มให้ถ้าไม่ได้ส่ง `onRoll`) ให้ตัดสินผลบนเซิร์ฟเวอร์ แล้วส่งผลเข้ามา จะส่งเป็น `Promise` ก็ได้ ระหว่างรอมันจะเขย่าหรือหมุนไปเรื่อย ๆ

คอมโพเนนต์เจ็ดตัวแรกแค่แสดงผล ตัวเกมเก็บคะแนนและของเอง ดูเกมเล็ก ๆ ที่ใช้ครบทั้งเจ็ดตัวได้ใน `apps/docs/src/demos/little-quest.tsx` (หน้า `/screens/little-quest`)

### ชุดไดอะแกรม

| ชื่อ | ใช้ทำอะไร |
| --- | --- |
| `SystemMap` | ระบบมีอะไรบ้าง ต่อกันยังไง เล่นให้ดูทีละขั้น เลือกดูทางที่พังได้ และกดเข้าไปดูข้างในการ์ดได้ |
| `Sequence` | ใครคุยกับใคร เรียงจากก่อนไปหลัง |
| `Flowchart` | คำถามที่พาไปหาคำตอบ คนอ่านกดเลือกทางเอง |
| `StateMap` | สถานะของสิ่งหนึ่ง และอะไรทำให้มันเปลี่ยน |
| `DataTables` | ตารางในฐานข้อมูล และช่องไหนชี้ไปตารางไหน |
| `Layers` | อะไรซ้อนอยู่บนอะไร เหมือนชั้นของเค้ก |

ทุกตัวใส่แค่ข้อมูล แล้วการ์ดจะหาที่ของตัวเอง ถ้าอยากวางเองให้ใส่ `at` เป็นคอลัมน์กับแถว บนจอแคบ `SystemMap` กับ `StateMap` จะเปลี่ยนเป็นไหลจากบนลงล่างให้เอง ใช้คู่กับไอคอนกลุ่ม Software

### หน้าสำเร็จรูป

| หน้า | ไฟล์ที่ก๊อปไปใช้ | เปิดดูเต็มจอ |
| --- | --- | --- |
| เข้าสู่ระบบ | `apps/docs/src/demos/sign-in.tsx` | `/screens/sign-in` |
| ราคา | `apps/docs/src/demos/prices.tsx` | `/screens/prices` |
| โปรไฟล์ | `apps/docs/src/demos/profile.tsx` | `/screens/profile` |
| แดชบอร์ด | `apps/docs/src/demos/dashboard.tsx` | `/screens/dashboard` |

ก๊อปโค้ดจากหน้า `/examples/sign-in` และหน้าอื่นในกลุ่มเดียวกันจะสะดวกกว่า เพราะเปลี่ยนรูปและลิงก์ของเว็บนี้เป็นแบบทั่วไปให้แล้ว

### ไอคอนสี

ดูทั้งหมดและกดก๊อปโค้ดได้ที่หน้า `/icons` ส่วนไอคอนเส้นสีเดียวอยู่ที่ `/icons/line`

```tsx
import { GiftColorIcon } from "@jiab-ui/react/icons";

<GiftColorIcon className="size-12" />
<GiftColorIcon look="sticker" tone="blue" />
```

| Prop | ค่า |
| --- | --- |
| `look` | `line` เส้นขอบเข้ม (ค่าเริ่มต้น), `sticker` เพิ่มขอบขาวแบบปุ่ม, `plain` ไม่มีขอบ |
| `tone` | เปลี่ยนสีหลัก เช่น `red`, `blue` หรือ `main` ให้ตามสีของธีม |
| `label` | ชื่อที่ให้โปรแกรมอ่านหน้าจออ่าน ใส่เมื่อไม่มีตัวหนังสืออยู่ข้าง ๆ |

ไฟล์ SVG สำหรับใช้นอก React อยู่ใน `packages/ui/svg` (`line` และ `sticker`) ใช้สีของธีม Rice paper

ภาพวาดทุกตัวอยู่ใน `packages/ui/src/color-icons/drawings.ts` แก้หรือเพิ่มแล้วรัน `bun run icons` ตัวใหม่ต้องใส่ใน `groups.ts` ด้วย แสง เงา และเส้นขอบจะเติมให้เอง วาดให้อยู่ในช่วง 10 ถึง 90 ของกรอบ 100 หลังเอียงแล้ว ไม่อย่างนั้นเส้นขอบจะโดนตัด

### ภาพประกอบ

ผลไม้ ของขวัญ และเพื่อนทั้งหกตัวในเว็บเป็นสติกเกอร์แนวเดียวกับไอคอนสี คือมีเส้นขอบเข้มและขอบขาว ภาพวาดอยู่ใน `packages/art/src`

| ไฟล์ | วาดอะไร |
| --- | --- |
| `things.ts` | ผลไม้ ของขวัญ ของใช้ และภาพส่งใจบนเกาะ บนกรอบ 100 คูณ 100 |
| `friends.ts` | เพื่อนหกตัว เท้า และหมวก |
| `props.ts` | ต้นไม้ เวที และของที่ตั้งบนเกาะ |
| `coats.ts` | สีตัวแปดสี |

แก้แล้วรัน `bun run art` จะได้ไฟล์ใน `apps/docs/public/art` และ `packages/party-map/src/art.json` ใหม่ ห้ามแก้ไฟล์พวกนี้ด้วยมือ บนเกาะ เพื่อนกับของที่หยิบได้มีแค่เส้นขอบเข้มไม่มีขอบขาว เพราะตัว หมวก และเท้าวาดแยกกัน ส่วนฉาก เช่น ต้นไม้ เวที และกล่องของขวัญใบใหญ่ ไม่มีเส้นขอบ เพื่อให้กลืนกับพื้นและตัวละครเด่นกว่า

## ธีม

สลับธีมด้วย attribute ที่ `<html>`

| Attribute | ค่า |
| --- | --- |
| `data-theme` | `rice-paper` (ค่าเริ่มต้น), `tangerine`, `strawberry`, `sunset`, `matcha`, `lagoon`, `blueberry`, `cocoa`, `campfire` |
| `data-mode` | `night` กลางคืน, `auto` ตามเครื่อง ถ้าไม่ใส่คือกลางวัน ใช้ได้กับทุกธีม |
| `data-contrast` | `more` เพิ่มความต่างของสี |
| `data-motion` | `reduced` ปิดการเคลื่อนไหว |

ถ้าไม่ได้ตั้ง `data-contrast` หรือ `data-motion` ไว้ จะตามการตั้งค่าของเครื่องผู้ใช้

เพิ่มธีมใหม่ใน `packages/tokens/src/themes.ts` แล้วรัน `bun run tokens` เทสต์จะเช็ก contrast ของธีมให้ ถ้าอยากกำหนดสีไหนเองให้ใส่ใน `exact` สีที่เหลือจะคำนวณให้

สีที่เหมือนกันทุกธีมคือกระดาษห่อของขวัญ 8 สีใน `packages/tokens/src/wraps.ts` ใช้เป็น `bg-wrap-rose` หรือส่งชื่อให้ `GiftBox` ส่วนฉากกลางคืนใช้ `surface-night`

## หน้าตา

หน้าตาของ component มาจากต้นแบบ Cozy Party ใช้ utility ใน `packages/ui/src/styles.css`

| Utility | ใช้กับ |
| --- | --- |
| `key` | ของที่กดได้: ขอบขาว มีสันทึบด้านล่าง |
| `springy` | ใส่คู่กับ `key`: ลอยขึ้นตอนชี้ ยุบลงตอนกด แล้วเด้งกลับ |
| `lively` | ปุ่มที่มีรูป: รูปเอียงตามตอนชี้ |
| `gentle` | ของอื่นที่ตอบเมาส์: ขยับและเปลี่ยนสีนุ่มๆ ไม่เด้ง |
| `springing` | ตัวที่ถูกกด เลือก หรือเปิด: เด้งเข้าที่ ใส่เฉพาะตอนนั้น เช่น `peer-checked:springing` |
| `raised` | แผงและการ์ด |
| `stacked` | การ์ดที่มีอีกหลายใบซ้อนอยู่ข้างใต้ |
| `sunken` | ถาดที่บุ๋มลงไป ใส่ของที่เลื่อนหรือวางอยู่ข้างใน |
| `slot` | ช่องว่างเส้นประที่รอของมาใส่ |
| `picked` | ตัวที่ถูกเลือก: พื้นขาว ขอบสีหลัก |
| `outlined` | ช่องกรอก |

พื้น ลาย และขอบอยู่ใน `packages/ui/src/surfaces.css` ใช้ผสมกันได้ เช่น `surface-night pattern-stars raised` ลองผสมเองได้ในหน้า Surfaces

| กลุ่ม | Utility |
| --- | --- |
| พื้น | `surface-panel` `surface-paper` `surface-tint` `surface-bold` `surface-sky` `surface-hills` `surface-night` `surface-wood` `surface-cloth` `surface-curtain` |
| ลาย | `pattern-dots` `pattern-stripes` `pattern-checks` `pattern-lines` `pattern-waves` `pattern-stars` `pattern-confetti` `pattern-rays` ปรับสีด้วย `--pattern` และขนาดด้วย `--pattern-size` |
| ขอบ | `scalloped` `torn` `stamped` `notched` ใส่ `lifted` ที่กล่องข้างนอกด้วย ไม่อย่างนั้นเงาจะโดนตัดไปกับขอบ |

ฟอนต์อังกฤษคือ Fredoka จาก Fontsource ฟอนต์ไทยคือ Itim ซึ่งอยู่ใน `packages/ui/fonts` และเรียกใช้ด้วย `import "@jiab-ui/react/itim.css"` ต้นฉบับมีน้ำหนักเดียวและตัวเล็กกว่า Fredoka ไฟล์ชุดนี้จึงขยาย 17% และมีตัวหนาเพิ่ม เป็นชุดเดียวกับใน Cozy Party

## ควรรู้

- ตัวหนังสือสีขาวบนส้ม `#ee5f1f` ของธีม Tangerine มี contrast 3.34:1 ผ่าน WCAG AA เฉพาะตัวใหญ่ (3:1) จึงใช้เฉพาะตัวหนาขนาด 19px ขึ้นไป โหมด `data-contrast="more"` จะได้ 7.24:1 ส่วนส้ม `#fa6400` ของธีม Campfire ได้ 3.05:1 ใช้กฎเดียวกัน
- บรรทัดไทยที่ตัดคำด้วย `truncate` ให้ใส่ `leading-relaxed` ด้วย วรรณยุกต์จะได้ไม่ขาด
- เคอร์เซอร์มีครบ 34 แบบตามที่ CSS มี ใส่ `<Cursor />` ครั้งเดียวใน `JiabProvider` แล้ว component ทุกตัวจะใช้แบบที่ถูกเอง ส่วนหน้าของคุณใช้คลาสของ Tailwind เช่น `cursor-grab` ภาพวาดอยู่ใน `packages/ui/src/lib/cursor-art.ts`
- เสียงมี 71 แบบ (รายชื่ออยู่ใน `packages/ui/src/lib/sound-names.ts` วิธีสร้างอยู่ใน `synth.ts`) component เล่นเสียงของตัวเอง ส่วน `useSound()` ใช้เล่นเอง ปิดไว้เป็นค่าเริ่มต้น เปิดด้วย `<JiabProvider sound>` เสียงกดปุ่มเป็นเสียงอัดจากต้นแบบ อยู่ใน `packages/ui/src/lib/recordings.ts`
- กติกาเกม เช่น การสุ่มผู้โชคดี ไม่ได้อยู่ใน component ควรทำที่ server

## License

[MIT](LICENSE) ใช้ แก้ และแจกต่อได้ ส่วนฟอนต์ไทยใน `packages/ui/fonts` ใช้ [SIL Open Font License 1.1](packages/ui/fonts/OFL.txt)

ข้อความ commit เขียนเป็นภาษาอังกฤษตาม [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/)
