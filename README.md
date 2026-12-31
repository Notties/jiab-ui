<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/banner-night.webp">
    <img src=".github/assets/banner-day.webp" alt="Jiab UI: warm, round React components for websites, small games and parties. A chick hatches between an otter and a gecko." width="100%">
  </picture>
  <br><br>

  <a href="LICENSE"><img alt="license MIT" src="https://img.shields.io/badge/license-MIT-765dcf?style=flat-square&labelColor=2d2240"></a> <a href="https://react.dev"><img alt="React 19" src="https://img.shields.io/badge/React-19-765dcf?style=flat-square&labelColor=2d2240&logo=react&logoColor=fefaf3"></a> <a href="https://tailwindcss.com"><img alt="Tailwind CSS 4" src="https://img.shields.io/badge/Tailwind_CSS-4-765dcf?style=flat-square&labelColor=2d2240&logo=tailwindcss&logoColor=fefaf3"></a> <a href="https://www.typescriptlang.org"><img alt="TypeScript 5" src="https://img.shields.io/badge/TypeScript-5-765dcf?style=flat-square&labelColor=2d2240&logo=typescript&logoColor=fefaf3"></a> <a href="https://bun.sh"><img alt="Bun 1.4" src="https://img.shields.io/badge/Bun-1.4-765dcf?style=flat-square&labelColor=2d2240&logo=bun&logoColor=fefaf3"></a>

  <p>
    <a href="#-quick-start"><b>Quick start</b></a> &nbsp;
    <a href="#-components"><b>Components</b></a> &nbsp;
    <a href="#-themes"><b>Themes</b></a> &nbsp;
    <a href="#-color-icons"><b>Icons</b></a> &nbsp;
    <a href="#-contributing"><b>Contributing</b></a> &nbsp;
    <a href="README.th.md"><b>ภาษาไทย</b></a>
  </p>
</div>

**Jiab UI** is a React component library that looks like a cozy game: thick outlines, round corners and buttons you want to press. Jiab (เจี๊ยบ) is the sound a chick makes in Thai.

- **84 components** for websites, forms, parties, small games and software diagrams.
- **166 color icons** drawn in the same sticker style, also as plain SVG files.
- **9 themes**, each with a day and a night. You switch them with one attribute.
- **Made for everybody**: keyboard, screen readers, touch targets of at least 44 px, more contrast and less movement.
- **71 small sounds** and 34 cursors. Sound is off until you turn it on.
- **English and Thai** letters that fit together, with tone marks that are not cut off.

## <img src="packages/ui/svg/sticker/rocket.svg" width="30" height="30" alt="" align="center"> Quick start

You need [Bun](https://bun.sh) 1.4 or newer and Node.js 20.9 or newer.

```bash
git clone https://github.com/Notties/jiab-ui.git
cd jiab-ui
bun install
bun dev
```

Open http://localhost:3000. The site shows every component with examples, code to copy, notes on accessibility and a table of props. Press <kbd>/</kbd> on any page to search.

> [!NOTE]
> Jiab UI is not on npm yet. The packages live in this repository as workspaces, so an app next to them, such as `apps/docs`, can use them right away.

### Use it in an app

Add the packages to an app in this repository:

```json
"dependencies": {
  "@jiab-ui/react": "workspace:*",
  "@jiab-ui/tokens": "workspace:*",
  "@fontsource-variable/fredoka": "^5"
}
```

Add the styles. The `@source` path starts at the CSS file:

```css
@import "tailwindcss";
@import "@jiab-ui/tokens/themes.css";
@import "@jiab-ui/tokens/tailwind.css";
@import "@jiab-ui/react/styles.css";

@source "../../../../packages/ui/src";
```

Wrap the app in `JiabProvider` once, and put `className="jiab"` on `<body>`. Then use what you need:

```tsx
import { Button, useToast } from "@jiab-ui/react";

export function DrawButton() {
  const toast = useToast();
  return <Button onClick={() => toast.show({ title: "You drew Mali!" })}>Draw a name</Button>;
}
```

With Next.js, also add both packages to `transpilePackages`. The Installation page of the site has every step.

## <img src="packages/ui/svg/sticker/box.svg" width="30" height="30" alt="" align="center"> Components

<img src=".github/assets/components.webp" alt="Seven cards: Basics, Forms, Web, Party, Game, Diagrams and Icons, each with a number and a sticker." width="100%">

| Set | | What is inside |
| --- | --: | --- |
| **Basics** | 10 | Button, Icon Button, Tabs, Card, Dialog, Toast, Tag, Tooltip, Popover, Loader |
| **Forms** | 21 | Text Input, Text Area, Label, Search Input, Code Input, Checkbox, Radio Group, Switch, Slider, Number Input, Select, Combobox, Date Picker, Time Picker, Rating, Photo Input, Name List, Picture Choice, Tile Choice, Color Choice, Sort List |
| **Web** | 18 | Nav Bar, Menu, Drawer, Breadcrumbs, Pagination, Banner, Accordion, List, Table, Chart, Carousel, Progress, Skeleton, Empty State, QR Code, Scene, Footer, Cursor |
| **Party** | 16 | Avatar, Top Bar, Invite Card, Ticket, Stage Card, Name Roller, Gift Box, Gift Pair, Wish Card, Reaction Bar, Step List, Speech Bubble, Stamp Card, Check In, Confetti, Countdown |
| **Game** | 13 | Health Bar, Level Bar, Inventory, Quest List, Dialogue Box, Leaderboard, Result Card, Egg Machine, Lucky Wheel, Scratch Card, Memory Game, Catch Game, Dice |
| **Diagrams** | 6 | System Map, Sequence, Flowchart, State Map, Data Tables, Layers |

The site also has finished pages and small apps built from these pieces: sign in, prices, a profile, a dashboard, a fruit shop, a gift draw and an island to walk around on.

### Diagrams that explain themselves

<img src=".github/assets/system-map.webp" alt="A system map: a web app, an orders service, a database and a mail queue, joined by numbered arrows. A chick explains each step." width="560">

Give a diagram your data and it finds a place for every card. Press play to follow one step after the other.

```tsx
import { Flowchart } from "@jiab-ui/react";

<Flowchart
  label="Can I bring it back?"
  steps={[
    { id: "late", name: "More than 30 days?", kind: "question" },
    { id: "money", name: "Money back", kind: "end" },
    { id: "talk", name: "Talk to us", kind: "end" },
  ]}
  links={[
    { from: "late", to: "talk", text: "Yes" },
    { from: "late", to: "money", text: "No" },
  ]}
/>
```

## <img src="packages/ui/svg/sticker/palette.svg" width="30" height="30" alt="" align="center"> Themes

<img src=".github/assets/themes.webp" alt="Nine themes: Rice paper, Tangerine, Strawberry, Sunset, Matcha, Lagoon, Blueberry, Cocoa and Campfire." width="480">

```html
<html data-theme="matcha" data-mode="auto">
```

| Attribute | Values |
| --- | --- |
| `data-theme` | `rice-paper` (default), `tangerine`, `strawberry`, `sunset`, `matcha`, `lagoon`, `blueberry`, `cocoa`, `campfire` |
| `data-mode` | `night`, or `auto` to follow the device. Leave it out for day |
| `data-contrast` | `more` for stronger colors |
| `data-motion` | `reduced` for no movement |

Without `data-contrast` and `data-motion`, the settings of the device decide. To make a theme of your own, add a few colors to `packages/tokens/src/themes.ts` and run `bun run tokens`. The rest is worked out for you, and a test checks the contrast.

<details>
<summary><b>Grounds, patterns, depth and edges</b></summary>
<br>

These Tailwind utilities mix freely, such as `surface-night pattern-stars raised`. Try them on the Surfaces page of the site.

| Kind | Utilities |
| --- | --- |
| Grounds | `surface-panel` `surface-paper` `surface-tint` `surface-bold` `surface-sky` `surface-hills` `surface-night` `surface-wood` `surface-cloth` `surface-curtain` |
| Patterns | `pattern-dots` `pattern-stripes` `pattern-checks` `pattern-lines` `pattern-waves` `pattern-stars` `pattern-confetti` `pattern-rays` |
| Depth | `raised` for panels, `stacked` for a pile of cards, `sunken` for trays, `slot` for an empty place |
| Edges | `scalloped` `torn` `stamped` `notched`, with `lifted` on the box around them |

</details>

## <img src="packages/ui/svg/sticker/chick.svg" width="30" height="30" alt="" align="center"> Color icons

<img src="packages/ui/svg/sticker/chick.svg" width="52" height="52" alt="chick"> <img src="packages/ui/svg/sticker/gift.svg" width="52" height="52" alt="gift"> <img src="packages/ui/svg/sticker/strawberry.svg" width="52" height="52" alt="strawberry"> <img src="packages/ui/svg/sticker/coffee.svg" width="52" height="52" alt="coffee"> <img src="packages/ui/svg/sticker/campfire.svg" width="52" height="52" alt="campfire"> <img src="packages/ui/svg/sticker/trophy.svg" width="52" height="52" alt="trophy"> <img src="packages/ui/svg/sticker/rocket.svg" width="52" height="52" alt="rocket"> <img src="packages/ui/svg/sticker/heart.svg" width="52" height="52" alt="heart"> <img src="packages/ui/svg/sticker/database.svg" width="52" height="52" alt="database"> <img src="packages/ui/svg/sticker/shield.svg" width="52" height="52" alt="shield"> <img src="packages/ui/svg/sticker/popcorn.svg" width="52" height="52" alt="popcorn"> <img src="packages/ui/svg/sticker/mystery-box.svg" width="52" height="52" alt="mystery box"> <img src="packages/ui/svg/sticker/rainbow.svg" width="52" height="52" alt="rainbow"> <img src="packages/ui/svg/sticker/frog.svg" width="52" height="52" alt="frog">

```tsx
import { GiftColorIcon } from "@jiab-ui/react/icons";

<GiftColorIcon className="size-12" />
<GiftColorIcon look="sticker" tone="blue" />
```

There are three looks: `line`, `sticker` and `plain`. Not using React? Take the files from [`packages/ui/svg`](packages/ui/svg).

## <img src="packages/ui/svg/sticker/folder.svg" width="30" height="30" alt="" align="center"> What is where

```
packages/tokens      colors, themes and Tailwind tokens
packages/ui          the components and icons (no next/* in here)
packages/art         the pictures of the site and the island
packages/party-map   the island: rules, pretend friends and drawing
apps/docs            the site, made with Next.js
```

| Command | What it does |
| --- | --- |
| `bun dev` | Opens the site |
| `bun run check` | Checks types, lint, the tables of props and the tests |
| `bun run build` | Builds the site |
| `bun run tokens` | Makes `themes.css` again after a change of colors |
| `bun run icons` | Makes the icons and SVG files again after a change of drawings |
| `bun run art` | Makes the pictures of the site again |
| `bun run props` | Makes the tables of props again |
| `bun run share` | Draws the pictures for shared links and the app icons again. Needs Chrome |

### Put the site online

Tell the build where the site will live, so the sitemap, the shared links and the Thai and English home pages point to the right place:

```bash
SITE_URL=https://your-address.com bun run build
```

Vercel and AWS Amplify tell their own address, so there you only need `SITE_URL` for a domain of your own. The titles and descriptions come from `apps/docs/src/docs/site.ts` and `apps/docs/src/docs/seo.ts`.

## <img src="packages/ui/svg/sticker/wand.svg" width="30" height="30" alt="" align="center"> Contributing

Ideas, bug reports and pull requests are welcome.

1. Make a branch, and run `bun install`.
2. For a new component, write the examples in `apps/docs/src/demos`, add the page to `apps/docs/src/docs/site.ts` and its text to the file of its set, such as `apps/docs/src/docs/web.tsx`. Describe every prop with a JSDoc comment, then run `bun run props`.
3. Run `bun run check`. It tells you if something is missing.
4. Write commit messages in English, as [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/):

```
feat(ui): add a time picker
fix(tokens): raise the contrast of the cocoa theme
docs: explain how to add a theme
```

Files that are made by a command, such as `themes.css` and everything in `packages/ui/svg`, are never changed by hand.

## <img src="packages/ui/svg/sticker/heart.svg" width="30" height="30" alt="" align="center"> License

[MIT](LICENSE). Use it, change it and share it.

The Thai font in [`packages/ui/fonts`](packages/ui/fonts) is based on Itim and keeps its own license, the [SIL Open Font License 1.1](packages/ui/fonts/OFL.txt). The recorded button sounds are CC0. The GitHub mark belongs to GitHub.
