import { wrapNames } from "@jiab-ui/tokens";
import { part, Written, type Part } from "./parts";

export type Values = Record<string, string | boolean | number>;

export type Control =
  | { kind: "choice"; name: string; label: string; options: readonly (string | readonly [value: string, label: string])[]; start: string }
  | { kind: "switch"; name: string; label: string; start: boolean; when?: (values: Values) => boolean }
  | { kind: "text"; name: string; label: string; start: string }
  | { kind: "number"; name: string; label: string; min: number; max: number; step?: number; start: number };

export interface Play {
  controls: readonly Control[];
  make: (values: Values) => Part;
  /** For things that fill the width. */
  wide?: boolean;
}

/** Leaves out what is normal, so the code stays short. */
const not = <T>(normal: T, value: T) => (value === normal ? undefined : value);
const pick = <T,>(options: Record<string, T>, value: unknown): T | undefined => options[String(value)];
const nothing = new Written("() => {}", () => {});

const size: Control = { kind: "choice", name: "size", label: "Size", options: [["sm", "Small"], ["md", "Medium"], ["lg", "Large"]], start: "md" };
const disabled: Control = { kind: "switch", name: "disabled", label: "Disabled", start: false };
const labelInside: Control = { kind: "switch", name: "labelInside", label: "Label inside", start: false };
const state: Control = { kind: "choice", name: "state", label: "Note", options: [["hint", "Hint"], ["error", "Error"], ["success", "Success"], ["none", "None"]], start: "hint" };
const note = (v: Values, hint: string, error: string, success: string) => ({ hint: v.state === "hint" && hint, error: v.state === "error" && error, success: v.state === "success" && success });
const tones = [["common", "Lilac"], ["special", "Pink"], ["rare", "Blue"], ["go", "Green"], ["stop", "Red"], ["coin", "Yellow"]] as const;
const fruits = [["mango", "Mango"], ["coconut", "Coconut"], ["banana", "Banana"], ["mangosteen", "Mangosteen"]] as const;
const friends = [["otter", "Otter"], ["elephant", "Elephant"], ["kitty", "Kitty"], ["duck", "Duck"], ["gecko", "Gecko"], ["chick", "Chick"]] as const;
const sticker = (name: unknown) => (name === "none" ? undefined : part(`${String(name)}ColorIcon`, { look: "sticker" }));
const stickers: Control = { kind: "choice", name: "sticker", label: "Sticker", options: [["none", "None"], "Heart", "Star", "Crown", "Kitty"], start: "Star" };

/** What you can change on the page of a component. The page shows it first, above the examples. */
export const plays: Record<string, Play> = {
  button: {
    controls: [
      { kind: "text", name: "text", label: "Words", start: "Add a friend" },
      { kind: "choice", name: "variant", label: "Kind", options: [["primary", "Primary"], ["coin", "Coins"], ["confirm", "Confirm"], ["quiet", "Quiet"], ["ink", "Dark"], ["danger", "Danger"], ["link", "Link"]], start: "primary" },
      size,
      { kind: "choice", name: "icon", label: "Icon", options: [["none", "None"], ["PlusIcon", "Plus"], ["HeartIcon", "Heart"], ["GiftColorIcon", "Gift"], ["StarColorIcon", "Star"]], start: "PlusIcon" },
      { kind: "switch", name: "loading", label: "Loading", start: false },
      disabled,
    ],
    make: (v) => part("Button", { variant: not("primary", v.variant), size: not("md", v.size), icon: v.icon !== "none" && part(String(v.icon)), loading: v.loading, disabled: v.disabled }, String(v.text) || "Button"),
  },
  "icon-button": {
    controls: [
      { kind: "choice", name: "icon", label: "Icon", options: [["HeartIcon", "Heart"], ["BagIcon", "Bag"], ["GearIcon", "Settings"], ["BellColorIcon", "Bell"], ["GiftColorIcon", "Gift"]], start: "BagIcon" },
      { kind: "choice", name: "variant", label: "Kind", options: [["quiet", "Quiet"], ["primary", "Primary"], ["coin", "Coins"], ["confirm", "Confirm"], ["ink", "Dark"], ["danger", "Danger"]], start: "primary" },
      size,
      { kind: "number", name: "count", label: "Count", min: 0, max: 120, start: 3 },
      disabled,
    ],
    make: (v) => part("IconButton", { label: pick({ HeartIcon: "Like", BagIcon: "Bag", GearIcon: "Settings", BellColorIcon: "News", GiftColorIcon: "Gifts" }, v.icon), icon: part(String(v.icon)), variant: not("quiet", v.variant), size: not("md", v.size), count: not(0, v.count), disabled: v.disabled }),
  },
  card: {
    controls: [
      { kind: "choice", name: "art", label: "Picture", options: fruits, start: "mango" },
      { kind: "choice", name: "color", label: "Color", options: tones, start: "coin" },
      { kind: "choice", name: "pattern", label: "Pattern", options: [["bands", "Bands"], ["rays", "Rays"], ["dots", "Dots"], ["stars", "Stars"], ["confetti", "Confetti"], ["waves", "Waves"], ["stripes", "Stripes"], ["checks", "Checks"]], start: "rays" },
      { kind: "switch", name: "number", label: "Number", start: true },
      { kind: "switch", name: "pile", label: "Pile", start: false },
      { kind: "switch", name: "button", label: "Button", start: true },
    ],
    make: (v) => part("Card", { pile: v.pile, className: "w-60" },
      v.number === true && part("CardNumber", { label: "Level 7" }, "7"),
      part("CardArt", { color: not("common", v.color), pattern: not("bands", v.pattern) }, part("Art", { name: v.art })),
      part("CardTitle", {}, pick(Object.fromEntries(fruits), v.art)),
      part("CardText", {}, "Picked this morning."),
      v.button === true && part("Button", { size: "sm", className: "mx-auto mt-3.5" }, "Add to bag")),
  },
  tag: {
    controls: [
      { kind: "text", name: "text", label: "Words", start: "Ready" },
      { kind: "choice", name: "variant", label: "Color", options: [["plain", "Plain"], ...tones], start: "go" },
      { kind: "choice", name: "icon", label: "Icon", options: [["none", "None"], ["CheckIcon", "Check"], ["StarIcon", "Star"], ["CrownColorIcon", "Crown"], ["HeartColorIcon", "Heart"]], start: "CheckIcon" },
      { kind: "switch", name: "remove", label: "Can be removed", start: false },
    ],
    make: (v) => part("Tag", { variant: not("plain", v.variant), icon: v.icon !== "none" && part(String(v.icon)), onRemove: v.remove === true && nothing }, String(v.text) || "Tag"),
  },
  tooltip: {
    controls: [
      { kind: "text", name: "title", label: "Title", start: "Sleep" },
      { kind: "text", name: "text", label: "One more line", start: "Saves the game too" },
      { kind: "choice", name: "side", label: "Side", options: [["top", "Top"], ["right", "Right"], ["bottom", "Bottom"], ["left", "Left"]], start: "top" },
    ],
    make: (v) => part("Tooltip", { title: String(v.title) || "Tooltip", text: v.text || undefined, side: not("top", v.side) }, part("IconButton", { label: "Sleep", icon: part("MoonIcon") })),
  },
  cursor: {
    controls: [
      { kind: "choice", name: "tone", label: "Tone", options: [["gold", "Yellow"], ["main", "Theme"], ["pink", "Pink"], ["orange", "Orange"], ["green", "Green"], ["blue", "Blue"], ["cream", "Cream"]], start: "gold" },
      size,
      { kind: "choice", name: "look", label: "Arrow", options: [["chick", "With a face"], ["plain", "Plain"]], start: "chick" },
      { kind: "switch", name: "sparks", label: "Sparks", start: true },
    ],
    make: (v) => part("Cursor", { tone: not("gold", v.tone), size: not("md", v.size), look: not("chick", v.look), sparks: v.sparks }, part("Card", { className: "grid w-64 gap-4 p-5" }, part("TextInput", { label: "Type here" }), part("Button", {}, "Press me"), part("Button", { variant: "quiet", disabled: true }, "Not yet"))),
  },
  "text-input": {
    wide: true,
    controls: [
      { kind: "text", name: "label", label: "Label", start: "Party name" },
      state,
      { kind: "choice", name: "icon", label: "Icon", options: [["none", "None"], ["PenIcon", "Pen"], ["UserIcon", "Person"], ["GiftColorIcon", "Gift"]], start: "PenIcon" },
      labelInside,
      { kind: "switch", name: "max", label: "Counter", start: false },
      { kind: "switch", name: "optional", label: "Optional", start: false },
      disabled,
    ],
    make: (v) => part("TextInput", { label: String(v.label) || "Label", labelInside: v.labelInside, icon: v.icon !== "none" && part(String(v.icon)), ...note(v, "Friends see this on the invitation.", "Give the party a name.", "Nice name!"), max: v.max === true && 24, optional: v.optional, disabled: v.disabled }),
  },
  select: {
    wide: true,
    controls: [
      { kind: "text", name: "label", label: "Label", start: "Snack" },
      state,
      labelInside,
      { kind: "switch", name: "art", label: "Pictures", start: true },
      disabled,
    ],
    make: (v) => {
      const options = fruits.map(([value, label]) => ({ value, label }));
      const code = `[\n${fruits.map(([value, label]) => `    { value: "${value}", label: "${label}"${v.art ? `, art: <img src="/art/${value}.svg" alt="" />` : ""} },`).join("\n")}\n  ]`;
      return part("Select", { label: String(v.label) || "Label", labelInside: v.labelInside, ...note(v, "We bring it to your table.", "Pick a snack.", "Good choice!"), disabled: v.disabled, options: new Written(code, v.art ? options.map((o) => ({ ...o, art: part("Art", { name: o.value }) })) : options) });
    },
  },
  "date-picker": {
    wide: true,
    controls: [
      { kind: "switch", name: "popup", label: "In a popup", start: true },
      { kind: "switch", name: "labelInside", label: "Label inside", start: false, when: (v) => v.popup === true },
      { kind: "switch", name: "min", label: "No past days", start: true },
      { kind: "choice", name: "locale", label: "Language", options: [["en-US", "English"], ["th-TH", "Thai"], ["ja-JP", "Japanese"], ["de-DE", "German"]], start: "en-US" },
      { kind: "choice", name: "weekStartsOn", label: "Week starts on", options: [["0", "Sunday"], ["1", "Monday"]], start: "0" },
    ],
    make: (v) => part("DatePicker", { label: "When is the party?", popup: v.popup, labelInside: v.popup === true && v.labelInside, min: v.min === true && "today", locale: not("en-US", v.locale), weekStartsOn: v.weekStartsOn === "1" && 1 }),
  },
  slider: {
    wide: true,
    controls: [
      { kind: "text", name: "label", label: "Label", start: "Music" },
      { kind: "choice", name: "step", label: "Step", options: ["1", "5", "10", "25"], start: "5" },
      { kind: "switch", name: "icons", label: "Icons", start: true },
      { kind: "switch", name: "buttons", label: "Buttons", start: false },
      { kind: "switch", name: "showRange", label: "Range below", start: false },
      disabled,
    ],
    make: (v) => part("Slider", { label: String(v.label) || "Label", defaultValue: 50, step: not(1, Number(v.step)), start: v.icons === true && part("MuteIcon"), end: v.icons === true && part("SoundIcon"), buttons: v.buttons, showRange: v.showRange, disabled: v.disabled }),
  },
  banner: {
    wide: true,
    controls: [
      { kind: "text", name: "title", label: "Title", start: "Your box leaves today" },
      { kind: "text", name: "text", label: "One more line", start: "It arrives before noon." },
      { kind: "choice", name: "tone", label: "Tone", options: [["info", "Info"], ["success", "Success"], ["warning", "Warning"], ["danger", "Danger"]], start: "success" },
      { kind: "switch", name: "action", label: "Button", start: true },
      { kind: "switch", name: "close", label: "Can be closed", start: false },
    ],
    make: (v) => part("Banner", { tone: not("info", v.tone), title: String(v.title) || "Title", action: v.action === true && part("Button", { size: "sm", variant: "quiet" }, "Follow it"), onClose: v.close === true && nothing }, String(v.text)),
  },
  progress: {
    wide: true,
    controls: [
      { kind: "text", name: "label", label: "Label", start: "Gifts wrapped" },
      { kind: "number", name: "value", label: "Value", min: 0, max: 100, step: 5, start: 60 },
      { kind: "switch", name: "waiting", label: "Nobody knows how long", start: false },
    ],
    make: (v) => part("Progress", { label: String(v.label) || "Label", value: v.waiting ? null : v.value }),
  },
  loader: {
    controls: [
      { kind: "text", name: "label", label: "Label", start: "Looking for your friends" },
      { kind: "switch", name: "labelHidden", label: "Only read the label out", start: false },
      { kind: "choice", name: "size", label: "Size", options: [["sm", "Small"], ["md", "Medium"], ["lg", "Large"]], start: "lg" },
      { kind: "choice", name: "spots", label: "Spots", options: [["lilac", "Lilac"], ["pink", "Pink"], ["blue", "Blue"], ["green", "Green"], ["main", "Theme"]], start: "lilac" },
      { kind: "switch", name: "done", label: "Done", start: false },
    ],
    make: (v) => part("Loader", { label: String(v.label) || "Loading", labelHidden: v.labelHidden, size: not("md", v.size), spots: not("lilac", v.spots), done: v.done }),
  },
  avatar: {
    controls: [
      { kind: "choice", name: "friend", label: "Friend", options: friends, start: "otter" },
      { kind: "choice", name: "color", label: "Color", options: [["#f9bd85", "Orange"], ["#86c7ed", "Blue"], ["#86d2c1", "Mint"], ["#bdb1ee", "Lilac"], ["#f8d179", "Yellow"]], start: "#86c7ed" },
      { kind: "choice", name: "size", label: "Size", options: [["size-10", "Small"], ["", "Normal"], ["size-24", "Large"], ["size-36", "Huge"]], start: "size-24" },
    ],
    make: (v) => part("Avatar", { color: v.color, className: v.size || undefined }, part("Art", { name: v.friend })),
  },
  "gift-box": {
    controls: [
      { kind: "choice", name: "shape", label: "Box", options: [["cube", "Cube"], ["wide", "Wide"], ["tall", "Tall"], ["round", "Round"]], start: "cube" },
      { kind: "choice", name: "paper", label: "Paper", options: wrapNames.map((name) => [name, name[0]!.toUpperCase() + name.slice(1)] as const), start: "grape" },
      stickers,
      { kind: "switch", name: "open", label: "Open", start: false },
    ],
    make: (v) => part("GiftBox", { className: "w-40", shape: not("cube", v.shape), paper: not("rose", v.paper), sticker: sticker(v.sticker), open: v.open, label: v.open ? "An open gift" : "A gift" }),
  },
  ticket: {
    wide: true,
    controls: [
      { kind: "text", name: "label", label: "Label", start: "Lucky number" },
      { kind: "text", name: "number", label: "Number", start: "227" },
      { kind: "choice", name: "art", label: "Picture", options: [["gift", "Gift"], ["cup", "Cup"], ["mango", "Mango"], ["goldfish", "Goldfish"]], start: "cup" },
      { kind: "switch", name: "tag", label: "Tag", start: true },
    ],
    make: (v) => part("Ticket", { className: "max-w-[390px]", art: part("Art", { name: v.art }), label: v.label, number: v.number, tag: v.tag === true && part("Tag", { variant: "go" }, "In") }),
  },
  "wish-card": {
    controls: [
      { kind: "text", name: "text", label: "Wish", start: "Have a sweet year!" },
      { kind: "text", name: "from", label: "From", start: "Mali" },
      { kind: "choice", name: "look", label: "Look", options: [["paper", "Paper"], ["popcorn", "Popcorn"], ["marshmallow", "Marshmallow"]], start: "popcorn" },
      stickers,
    ],
    make: (v) => part("WishCard", { look: not("paper", v.look), from: v.from || undefined, sticker: sticker(v.sticker) }, String(v.text) || "…"),
  },
};

export const startOf = ({ controls }: Play): Values => Object.fromEntries(controls.map((c) => [c.name, c.start]));
