import type { ComponentDoc } from "./component-doc";

export const basics = {
  button: {
    examples: [
      { name: "Kinds", title: "Kinds", text: "The color says what kind of action it is, and means the same thing everywhere. Link is for a small extra, such as “Skip”." },
      { name: "Sizes", title: "Sizes", text: "48, 56 and 68 px tall. Large is for the one main button at the bottom of a phone screen." },
      { name: "WithIcon", title: "With an icon", text: "A line icon, a color icon or a small picture. The button picks the size of an icon." },
      { name: "Loading", title: "Loading", text: "It keeps its name and its width, so nothing jumps. Presses are ignored until it is done." },
      { name: "Disabled", title: "Disabled", text: "Say why right next to it, and keep it reachable with Tab so everybody finds the reason." },
      { name: "AsLink", title: "As a link", text: "For going to another page, use ButtonLink. It looks the same and is a real link." },
    ],
    parts: ["Button", "ButtonLink"],
    tips: ["Put the action on it: “Feed it”, never “OK”.", "Keep at least 8 px between two buttons."],
    keyboard: "Enter or Space presses it.",
    reader: "Says the action, not the icon. Loading keeps its name and adds “working”.",
    touch: "Never under 44 px.",
  },
  "icon-button": {
    examples: [
      { name: "Kinds", title: "Kinds", text: "Always give it a label. An icon alone says nothing to a screen reader." },
      { name: "Sizes", title: "Sizes", text: "48, 56 and 68 px across." },
      { name: "OnAndOff", title: "On and off", text: "With pressed it becomes a toggle. Change the picture too, so color is not the only sign." },
      { name: "WithCount", title: "With a count", text: "Above 99 it shows 99+. The real number is still read out." },
    ],
    parts: ["IconButton"],
    keyboard: "Tab to it, then Enter or Space.",
    reader: "The count is part of the name: “Bag, 3 new”.",
    touch: "Round target of 48 px or more.",
  },
  tabs: {
    examples: [
      { name: "Basic", title: "Basic" },
      { name: "WithCount", title: "With a count", text: "A little number for something new behind a tab." },
      { name: "WithIcons", title: "With icons", text: "Give every tab an icon, or none. Up to five fit on a phone." },
    ],
    parts: ["Tabs", "TabsList", "Tab", "TabsPanel"],
    tips: ["Use short words, so all tabs fit on one line on a phone.", "To go to another page, use links or a Nav Bar instead."],
    keyboard: "One Tab stop. Left and Right move, Home and End jump.",
    reader: "Says “tab, 2 of 3, selected”.",
    touch: "52 px tall.",
  },
  card: {
    examples: [
      { name: "Basic", title: "Basic", text: "A picture, a name, a line of text and one action." },
      { name: "Patterns", title: "Another pattern", text: "Two bands of light are there by default. There are seven more to choose from: rays, dots, stars, confetti, waves, stripes and checks." },
      { name: "WithNumber", title: "With a number", text: "Cost, level or amount. Always top left." },
      { name: "Pile", title: "Pile", text: "Shows that there is more underneath." },
      { name: "Pickable", title: "One big button", text: "CardButton makes the whole card the target. Use span inside, because a button cannot hold headings." },
    ],
    parts: ["Card", "CardButton", "CardArt", "CardTitle", "CardText", "CardNumber"],
    keyboard: "A card you can pick is one button, so it is one Tab stop.",
    reader: "Reads the name, the text, then “pressed” or “not pressed”.",
    touch: "The check says picked, not only the ring.",
  },
  dialog: {
    examples: [
      { name: "Basic", title: "Basic", text: "Give it a trigger and it opens by itself. On a phone it slides up from the bottom." },
      { name: "Controlled", title: "Open it yourself", text: "Keep open in your own state when something else than one button opens it." },
    ],
    parts: ["Dialog", "DialogClose"],
    tips: ["Put the action on the button: “Feed it”, never “OK”.", "Prefer Undo in a toast over “Are you sure?”. Ask only when it cannot be undone.", "For anything longer than a question, use a Drawer or a page."],
    keyboard: "Focus moves in and stays in. Esc closes it and focus goes back to the button.",
    reader: "Reads the title and the text when it opens.",
    touch: "On phones it sits at the bottom, where thumbs reach.",
  },
  toast: {
    examples: [
      { name: "Kinds", title: "Kinds", text: "Each kind brings its own sign: a bell, a check or a warning. Give it art to show your own picture instead." },
      { name: "WithUndo", title: "With Undo", text: "The better way to ask “Are you sure?”: do it, and offer a way back." },
    ],
    parts: [],
    hooks: ["useToast"],
    types: ["ToastOptions"],
    tips: ["It needs JiabProvider around the app.", "Three on screen at most. The oldest leaves first.", "toast.show() gives back an id. Pass it to toast.close() to take the note away early."],
    keyboard: "F6 or Tab goes to Undo. The timer stops while it has focus.",
    reader: "Spoken politely when you pause, never in the middle of a sentence.",
    touch: "Hover stops the timer. Swipe to send it away.",
  },
  tag: {
    examples: [
      { name: "Kinds", title: "Kinds", text: "Special and rare bring their own stars, so color is never the only sign." },
      { name: "WithIcon", title: "With an icon" },
      { name: "Removable", title: "Removable", text: "For filters and picked words." },
    ],
    parts: ["Tag"],
    keyboard: "Only the remove button takes focus.",
    reader: "Reads the word. The remove button says “Remove Fruit”.",
    touch: "The remove button is 44 px, bigger than it looks.",
  },
  tooltip: {
    examples: [
      { name: "Basic", title: "Basic", text: "Hover it, or press Tab." },
      { name: "Sides", title: "Sides", text: "It flips to the other side by itself when there is no room." },
    ],
    parts: ["Tooltip"],
    tips: ["Touch has no hover, so the same words also have to live somewhere else."],
    keyboard: "Opens on focus as well as on hover. Esc hides it.",
    reader: "Reads after the name of the thing it explains.",
  },
  popover: {
    examples: [
      { name: "Basic", title: "Basic", text: "For something people may want to read, but do not have to." },
      { name: "WithForm", title: "With a small form", text: "One or two fields. PopoverClose is a Button that also closes it." },
      { name: "Sides", title: "Sides", text: "It flips by itself when there is no room. With titleHidden the title is only read out." },
    ],
    parts: ["Popover", "PopoverClose"],
    tips: ["For a list of actions use a Menu, for one fact a Tooltip, and for a question that cannot wait a Dialog.", "Put sound={false} on the button that opens it, because the box has its own sound."],
    keyboard: "Enter opens it and focus goes inside. Esc closes it and focus goes back to the button.",
    reader: "Says the title when it opens. The page around it stays readable.",
    touch: "A press next to it closes it. The close button is 44 px.",
  },
  loader: {
    examples: [
      { name: "Basic", title: "Basic", text: "Say what is on its way, not only that something is." },
      { name: "Sizes", title: "Sizes", text: "48, 88 and 144 px. The spots can have another color." },
      { name: "Hatched", title: "When it is ready", text: "Set done, and the chick stays out and chirps." },
    ],
    parts: ["Loader"],
    tips: ["When you know how far it is, use Progress. When you know what it will look like, use a Skeleton.", "Under one second, show nothing at all. A flash is worse than a short wait."],
    reader: "Says the label once, and the new words when it is done.",
  },
} satisfies Record<string, ComponentDoc>;
