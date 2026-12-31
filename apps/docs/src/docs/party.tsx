import type { ComponentDoc } from "./component-doc";

export const party = {
  avatar: {
    examples: [
      { name: "Basic", title: "Basic", text: "The picture is only decoration, so write the name next to it." },
      { name: "Sizes", title: "Sizes", text: "Size it with a class." },
      { name: "Group", title: "A group", text: "A few faces and how many more there are. They stand up when you point at them." },
    ],
    parts: ["Avatar", "AvatarGroup"],
    reader: "One avatar stays silent, the name next to it is read. A group reads its names, or the words next to it.",
  },
  "top-bar": {
    examples: [{ name: "Basic", title: "Basic", stack: true }],
    parts: ["TopBar"],
    tips: ["For the top of a website with links, use a Nav Bar."],
    reader: "A Thai title gets the Thai voice.",
  },
  ticket: {
    examples: [{ name: "Basic", title: "Basic", stack: true }],
    parts: ["Ticket"],
    reader: "Reads the label, the number, then the tag.",
  },
  "stage-card": {
    examples: [{ name: "Basic", title: "Basic", text: "Four moments of one draw. Press the button to go through them.", stack: true }],
    parts: ["StageCard"],
    types: ["StagePerson"],
    reader: "Reads the names and what each one does.",
  },
  "name-roller": {
    examples: [{ name: "Basic", title: "Basic", text: "Decide the winner first. The roller only shows it, so everybody can see the same name.", stack: true }],
    parts: ["NameRoller"],
    tips: ["Let your server pick the winner, never the phone.", "With reduced motion the names do not run. It goes straight to the winner."],
    reader: "The running names stay silent. The winner is said once.",
  },
  "step-list": {
    examples: [{ name: "Basic", title: "Basic", text: "The white key slides to the step that is happening, and the line behind it fills up.", stack: true }],
    parts: ["StepList"],
    types: ["StepItem"],
    reader: "Says “current step”, and “done” after a finished one.",
  },
  "invite-card": {
    examples: [
      { name: "Basic", title: "Basic", stack: true },
      { name: "InThai", title: "In another language", text: "message is what gets copied, for example a whole invitation.", stack: true },
    ],
    parts: ["InviteCard"],
    tips: ["Leave out letters that look alike in a code, such as O and 0."],
    keyboard: "Tab to the button, Enter copies.",
    reader: "Reads the code, and says “Copied” after the press.",
    touch: "When it is narrow, the code moves below the picture.",
  },
  "gift-box": {
    examples: [
      { name: "Shapes", title: "Shapes" },
      { name: "Papers", title: "Papers", text: "Eight papers. Each brings a ribbon that shows on it, or pick your own with ribbon." },
      { name: "OpenIt", title: "Open it" },
      { name: "WrapIt", title: "Wrap it yourself", text: "Together with a Tile Choice and a Color Choice.", stack: true },
    ],
    parts: ["GiftBox"],
    tips: ["The papers are in wraps from @jiab-ui/tokens.", "With reduced motion the lid is open at once."],
    reader: "Reads the label as a picture. Without one it stays silent.",
  },
  "gift-pair": {
    examples: [
      { name: "Basic", title: "Basic", text: "One line per gift, for the end of a party.", stack: true },
      { name: "BothSides", title: "What you got and gave", text: "It gets smaller by itself, so both fit side by side on a phone. With onClick it is a button, here to read the wish.", stack: true },
    ],
    parts: ["GiftPair"],
    types: ["StagePerson"],
    keyboard: "With onClick it is one Tab stop.",
    reader: "“Mali gave Pomelo a gift”. Change the sentence with label.",
    touch: "The whole box is the target.",
  },
  "wish-card": {
    examples: [
      { name: "Basic", title: "Basic", stack: true },
      { name: "Snacks", title: "On a snack", text: "popcorn and marshmallow grow with the words.", stack: true },
    ],
    parts: ["WishCard"],
    tips: ["Keep a wish under 120 letters, for example with maxLength on the Text Area."],
    reader: "Reads the wish as a quote, then who wrote it. A Thai wish gets the Thai voice.",
  },
  "reaction-bar": {
    examples: [
      { name: "Basic", title: "Basic", text: "People press many times. Collect the presses and send them together.", stack: true },
      { name: "WithButton", title: "With a main button", text: "What you put inside takes the rest of the row.", stack: true },
    ],
    parts: ["ReactionBar"],
    types: ["Reaction"],
    tips: ["With reduced motion nothing flies up, so also show a count."],
    keyboard: "Every cheer is a Tab stop. Hold Enter to keep going.",
    reader: "“Send a cheer, group”, then the name of each one.",
    touch: "56 px across. Keep it at the bottom, near the thumb.",
  },
  "speech-bubble": {
    examples: [
      { name: "Basic", title: "Basic", text: "New words jump out of the speaker, who nods along.", stack: true },
      { name: "Sides", title: "Where the speaker stands" },
      { name: "Chat", title: "In a chat", text: "Paper for the others, the main color for you. Three dots while somebody is typing.", stack: true },
    ],
    parts: ["SpeechBubble"],
    tips: ["Keep it to one or two sentences. Nobody reads a long speech.", "For a fact about a button, use Tooltip instead."],
    reader: "New words are read out when they come, and so is who is typing.",
  },
  "stamp-card": {
    examples: [
      { name: "Basic", title: "Basic", text: "You count, the card stamps. It comes down hard, a little crooked, and every time in another way.", stack: true },
      { name: "Short", title: "Another size and stamp", stack: true },
    ],
    parts: ["StampCard"],
    tips: ["Start people with one stamp on it. A card that has begun is easier to finish."],
    reader: "Reads “7 of 10” when a stamp is added. The places are only a picture of that.",
  },
  "check-in": {
    examples: [
      { name: "Basic", title: "Basic", text: "Only the next day can be pressed. The last one is the big one.", stack: true },
      { name: "UntilTomorrow", title: "Until tomorrow", text: "Turn open off once today is done. You know best when a day starts.", stack: true },
      { name: "InThai", title: "In another language", stack: true },
    ],
    parts: ["CheckIn"],
    types: ["CheckInDay"],
    tips: ["Be kind to somebody who misses a day: go on where they were, do not start over."],
    keyboard: "The day that can be opened is a button. The others are not.",
    reader: "“Day 3, 20 coins, done”, as a list in order.",
    touch: "Every day is at least 128 px tall.",
  },
  confetti: {
    examples: [{ name: "Basic", title: "Basic", text: "It falls once, over the nearest box with position: relative. Give it a new key to let it fall again.", stack: true }],
    parts: ["Confetti"],
    tips: ["It is decoration, so also say what happened in words.", "With reduced motion it does not show."],
    reader: "Stays silent.",
  },
  countdown: {
    examples: [
      { name: "Basic", title: "Basic", text: "Write the time zone with the moment, so it is the same one for everybody.", stack: true },
      { name: "Soon", title: "The last seconds", text: "Three, two, one can be heard. What you put inside takes its place at zero.", stack: true },
      { name: "InThai", title: "In another language", text: "The words under the numbers come from the locale. Leave out units nobody needs.", stack: true },
    ],
    parts: ["Countdown"],
    tips: ["Leave out the seconds when it is still weeks away. It is calmer to look at.", "It uses the clock of the device. When it has to be exact, such as for a sale, let your server decide."],
    reader: "Reads the time left when people come to it, not every second. What comes at zero is said once.",
  },
} satisfies Record<string, ComponentDoc>;
