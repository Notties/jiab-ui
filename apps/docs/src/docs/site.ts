/** Where the code lives. */
export const repository = "https://github.com/Notties/jiab-ui";

/** Every page of the site, in reading order. The menu, the search and "next page" all come from here. */
export interface Page {
  href: string;
  title: string;
  /** One line: what the page or the component is for. */
  text: string;
}

export interface Part {
  id: string;
  title: string;
  pages: readonly Page[];
}

const component = (slug: string, title: string, text: string): Page => ({ href: `/components/${slug}`, title, text });

export const componentGroups = [
  {
    id: "basics",
    title: "Basics",
    pages: [
      component("button", "Button", "Anything you can do. One main button per screen, the rest stay quiet."),
      component("icon-button", "Icon Button", "For small actions everybody knows."),
      component("tabs", "Tabs", "Switch pages in the same place. Three to five."),
      component("card", "Card", "Holds a picture, a name, a line of text and one action."),
      component("dialog", "Dialog", "Stops everything to ask one clear question."),
      component("toast", "Toast", "A short note that leaves by itself, but waits while you read it."),
      component("tag", "Tag", "A small word that sorts or marks things."),
      component("tooltip", "Tooltip", "One extra fact. Never something you must know."),
      component("popover", "Popover", "A small box that springs out of a button, with anything inside."),
      component("loader", "Loader", "An egg that rocks until the chick looks out, for a short wait."),
    ],
  },
  {
    id: "forms",
    title: "Forms",
    pages: [
      component("text-input", "Text Input", "For names and short notes."),
      component("text-area", "Text Area", "For wishes, notes and longer words."),
      component("label", "Label", "The name of a control, for the ones you build yourself."),
      component("search-input", "Search Input", "Finds something in a list while you type."),
      component("code-input", "Code Input", "For joining a room with a short code."),
      component("checkbox", "Checkbox", "Pick as many as you like."),
      component("radio-group", "Radio Group", "Pick exactly one."),
      component("switch", "Switch", "On or off, right away. No save button."),
      component("slider", "Slider", "For amounts you feel, like a budget."),
      component("number-input", "Number Input", "A small exact number: press minus or plus, or type it."),
      component("select", "Select", "One choice from a longer list."),
      component("combobox", "Combobox", "One choice from a very long list: type a few letters to find it."),
      component("date-picker", "Date Picker", "For one day, with the month in view."),
      component("time-picker", "Time Picker", "A time of day, on two wheels under a small sky."),
      component("rating", "Rating", "How good it was, in stars."),
      component("photo-input", "Photo Input", "Pictures from a phone or a computer, by a press or a drop."),
      component("name-list", "Name List", "Add many people at once. Made for a lucky draw."),
      component("picture-choice", "Picture Choice", "A radio group for things you know by sight."),
      component("tile-choice", "Tile Choice", "Small pictures to pick one from, side by side or in rows that scroll."),
      component("color-choice", "Color Choice", "A row of round colors to pick one from."),
      component("sort-list", "Sort List", "Put things in order: drag them, or use the arrow keys."),
    ],
  },
  {
    id: "web",
    title: "Web",
    pages: [
      component("nav-bar", "Nav Bar", "The top of a website. When the links no longer fit, they move into a menu."),
      component("menu", "Menu", "A few actions behind one button."),
      component("drawer", "Drawer", "Slides in from an edge: menus, filters, a basket."),
      component("breadcrumbs", "Breadcrumbs", "The way back up, when pages sit inside pages."),
      component("pagination", "Pagination", "A long list, one page at a time."),
      component("banner", "Banner", "A message that stays until it is dealt with."),
      component("accordion", "Accordion", "Questions and answers that open one by one."),
      component("list", "List", "Rows with a picture, a name and one thing at the end."),
      component("table", "Table", "Things to compare, side by side. Press a title to sort."),
      component("chart", "Chart", "Bars, lines and a ring, for numbers that say more as a picture."),
      component("carousel", "Carousel", "Pictures or cards to look through one at a time."),
      component("progress", "Progress", "How far something has come."),
      component("skeleton", "Skeleton", "The shape of something that is still loading."),
      component("empty-state", "Empty State", "For an empty list, no results, or a page that is not there."),
      component("qr-code", "QR Code", "A link for a phone camera, made on the spot."),
      component("scene", "Scene", "A sky with hills and party flags, for the top of a page or a small picture."),
      component("footer", "Footer", "The bottom of a website: who you are and where everything is."),
      component("cursor", "Cursor", "Cute mouse cursors for the whole page: 34 kinds, from the arrow to the waiting egg."),
    ],
  },
  {
    id: "party",
    title: "Party",
    pages: [
      component("avatar", "Avatar", "A friend in a circle."),
      component("top-bar", "Top Bar", "Who you are and where you are, on top of a phone screen."),
      component("invite-card", "Invite Card", "Three ways into a room: scan it, type it, or send it."),
      component("ticket", "Ticket", "A number to keep, torn off a roll."),
      component("stage-card", "Stage Card", "Who draws, whose gift it is, and who walks up."),
      component("name-roller", "Name Roller", "Names run by and one stays."),
      component("gift-box", "Gift Box", "A wrapped gift in your own shape, paper and sticker."),
      component("gift-pair", "Gift Pair", "Who gave to whom, with the gift on its way."),
      component("wish-card", "Wish Card", "Kind words on paper, popcorn or a marshmallow."),
      component("reaction-bar", "Reaction Bar", "Quick cheers for a crowd. Each press sends one up."),
      component("step-list", "Step List", "What happens, in order, and where you are now."),
      component("speech-bubble", "Speech Bubble", "Somebody says something: a mascot, a story, a chat."),
      component("stamp-card", "Stamp Card", "A stamp for every visit, and something nice when it is full."),
      component("check-in", "Check In", "A small gift for every day somebody comes back."),
      component("confetti", "Confetti", "Paper bits that fall once, for the big moment."),
      component("countdown", "Countdown", "How long until it starts, on cards that flip."),
    ],
  },
  {
    id: "game",
    title: "Game",
    pages: [
      component("health-bar", "Health Bar", "Hearts or a bar for health, energy and magic. You see what a hit cost."),
      component("level-bar", "Level Bar", "Points that lead to the next level, with a star that jumps when you get there."),
      component("inventory", "Inventory", "A bag with places for things. Pick one to see what it does."),
      component("quest-list", "Quest List", "What there is to do, how far it is, and a reward to claim."),
      component("dialogue-box", "Dialogue Box", "Somebody in a story talks, letter by letter, and waits for your answer."),
      component("leaderboard", "Leaderboard", "Who has the most points. The first three stand on steps."),
      component("result-card", "Result Card", "The end of a round: stars land, points count up, and on it goes."),
      component("egg-machine", "Egg Machine", "Turn the knob, an egg falls out, and something is in it."),
      component("lucky-wheel", "Lucky Wheel", "Spin it, and it stops where your site says."),
      component("scratch-card", "Scratch Card", "Scratch the foil away with a finger, and see what is under it."),
      component("memory-game", "Memory Game", "Turn two cards at a time, and find what belongs together."),
      component("catch-game", "Catch Game", "They look out of their holes for a moment. Be quick with the hammer."),
      component("dice", "Dice", "One to six dice that jump, roll and lie still."),
    ],
  },
  {
    id: "diagrams",
    title: "Diagrams",
    pages: [
      component("system-map", "System Map", "How a system is built, on a board with cards and roads. Play it step by step."),
      component("sequence", "Sequence", "Who says what to whom, one after the other. Play it, or jump to a number."),
      component("flowchart", "Flowchart", "Questions that lead to an answer. The reader walks through and chooses."),
      component("state-map", "State Map", "How something can be, and what brings it from one state to the next."),
      component("data-tables", "Data Tables", "The tables of a database, and how they belong together."),
      component("layers", "Layers", "What stands on what, from top to bottom, like a cake."),
    ],
  },
] as const satisfies readonly Part[];

export const parts: readonly Part[] = [
  {
    id: "start",
    title: "Get started",
    pages: [
      { href: "/docs", title: "Introduction", text: "What Jiab UI is, and how these pages work." },
      { href: "/docs/installation", title: "Installation", text: "Five small steps in a Next.js app with Tailwind CSS 4." },
      { href: "/docs/theming", title: "Theming", text: "Pick one of nine themes, or make your own from a few colors." },
      { href: "/docs/accessibility", title: "Accessibility", text: "Keyboard, screen reader, touch, contrast and motion." },
      { href: "/docs/sound", title: "Sound", text: "71 small sounds for presses, news, parties and animals. Off until you turn them on." },
    ],
  },
  {
    id: "foundations",
    title: "Foundations",
    pages: [
      { href: "/docs/colors", title: "Colors", text: "Components ask for a role, never a fixed color." },
      { href: "/docs/typography", title: "Typography", text: "Two round typefaces and five sizes." },
      { href: "/docs/surfaces", title: "Surfaces", text: "What things are made of: grounds, patterns, edges, and a lip that makes them feel solid." },
      { href: "/icons", title: "Color icons", text: "Color icons with the same soft corners, light and lip as the buttons." },
      { href: "/icons/line", title: "Line icons", text: "One color, for small sizes and for inside buttons." },
    ],
  },
  { id: "components", title: "Components", pages: [{ href: "/components", title: "All components", text: "Everything in the library, on one page." }] },
  ...componentGroups,
  {
    id: "pages",
    title: "Ready-made pages",
    pages: [
      { href: "/examples/sign-in", title: "Sign in page", text: "For people who come back and people who are new. A chick looks after the door." },
      { href: "/examples/prices", title: "Prices page", text: "Say how many guests are coming, and the plan that fits steps forward." },
      { href: "/examples/profile", title: "Profile page", text: "Somebody's own page, with parties, wishes and stickers. They can edit it." },
      { href: "/examples/dashboard", title: "Dashboard page", text: "One party at a glance: how long still, who is coming, and what is left to do." },
    ],
  },
  {
    id: "examples",
    title: "Examples",
    pages: [
      { href: "/examples/invite-form", title: "Invite form", text: "A real form. Leave the name empty and press send: it takes you to what is missing." },
      { href: "/examples/fruit-shop", title: "Fruit shop", text: "A small shop made of the web pieces." },
      { href: "/examples/little-quest", title: "Little quest", text: "A small game: look into the bushes, find three mangoes, and mind the chilies." },
      { href: "/examples/cozy-party", title: "Cozy Party", text: "One whole evening at the campfire: make a room, wrap a gift, and let the popcorn pick whose gift you get." },
      { href: "/examples/gift-draw", title: "Gift draw", text: "An office party for six. Everybody gives one gift and gets one, then two big prizes." },
      { href: "/examples/party-island", title: "Party island", text: "Up to 150 friends on one island: walk around, hunt boxes, open the big prize together." },
    ],
  },
];

export const pages: readonly Page[] = parts.flatMap((part) => part.pages);
export const componentCount = componentGroups.reduce((sum, group) => sum + group.pages.length, 0);

export function pageAt(href: string) {
  const index = pages.findIndex((page) => page.href === href);
  if (index < 0) throw new Error(`${href} is not listed in docs/site.ts`);
  const part = parts.find((p) => p.pages.some((page) => page.href === href))!;
  return { page: pages[index]!, part, before: pages[index - 1], after: pages[index + 1] };
}

export interface Found {
  page: Page;
  part: Part;
}

const everything: readonly Found[] = parts.flatMap((part) => part.pages.map((page) => ({ page, part })));

/** Pages that have every word, best name first. Without words it is every page, in reading order. */
export function searchPages(text: string): readonly Found[] {
  const words = text.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return everything;
  const typed = words.join(" ");
  const place = ({ page }: Found) => {
    const title = page.title.toLowerCase();
    if (title.startsWith(typed) || title.replaceAll(" ", "").startsWith(typed)) return 0;
    if (title.includes(` ${typed}`)) return 1;
    return title.includes(words[0]!) ? 2 : 3;
  };
  return everything
    .filter(({ page, part }) => words.every((word) => `${page.title} ${page.title.replaceAll(" ", "")} ${part.title} ${page.text}`.toLowerCase().includes(word)))
    .toSorted((a, b) => place(a) - place(b));
}
