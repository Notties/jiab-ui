import type { ComponentDoc } from "./component-doc";

export const game = {
  "health-bar": {
    examples: [
      { name: "Basic", title: "Hearts", text: "A lost heart falls out of the row. The last one beats, so everybody knows.", stack: true },
      { name: "Bars", title: "Bars", text: "For bigger numbers. After a hit the lost part stays white for a moment, so you see how much it was.", stack: true },
      { name: "Pictures", title: "Other pictures", text: "Halves work too." },
      { name: "OneColor", title: "Your own bar", text: "Any color, any picture, any words.", stack: true },
    ],
    parts: ["Hearts", "HealthBar"],
    tips: ["Use hearts up to about ten, and a bar for more.", "For how far something has come, use Progress."],
    reader: "Hearts are one picture: “Your hearts, 3 of 5”. A bar is a meter with its name and its value.",
  },
  "level-bar": {
    examples: [
      { name: "Basic", title: "Basic", text: "Win a race: the bar fills up, the star jumps, and it starts again with what is left over.", stack: true },
      { name: "WithReward", title: "Something to look forward to", text: "next shows what waits at the next level.", stack: true },
      { name: "InThai", title: "In another language", stack: true },
    ],
    parts: ["LevelBar"],
    tips: ["Give it the points inside this level, not all points ever.", "Raise the level yourself. The bar sees the new number and celebrates."],
    reader: "A progress bar called “Level 7”. A new level is said once.",
  },
  inventory: {
    examples: [
      { name: "Basic", title: "Basic", text: "Pick something, then use it up. The red dot marks what nobody has looked at yet.", stack: true },
      { name: "Small", title: "A small one", text: "Any number of places and columns. The words inside show until something is picked.", stack: true },
    ],
    parts: ["Inventory"],
    types: ["InventoryItem"],
    tips: ["The columns stay the same on every screen, so people remember where things are.", "How rare something is shows as a color and as one to three stars, never as a color alone."],
    keyboard: "One Tab stop. The arrow keys walk through the grid, Home and End go to the first and the last thing.",
    reader: "Each thing is read with its name, how many there are and how rare it is. Then what it does.",
    touch: "When it is narrow, the words move below the bag.",
  },
  "quest-list": {
    examples: [
      { name: "Basic", title: "Basic", text: "Claim the coins, then pick two flowers.", stack: true },
      { name: "InThai", title: "In another language", stack: true },
    ],
    parts: ["QuestList"],
    types: ["Quest"],
    tips: ["Three to five are enough for a day.", "Put the ones that are ready on top if the list is long. It keeps the order you give it."],
    keyboard: "Tab goes from one Claim button to the next. After a press the focus stays in the same row.",
    reader: "The button says which reward it is for, such as “Claim the reward for Feed the goldfish”.",
  },
  "dialogue-box": {
    examples: [
      { name: "Basic", title: "With answers", text: "Press on the words to see all of them at once. Answers come when everything is said.", stack: true },
      { name: "TwoPeople", title: "Two people", text: "side puts the speaker left or right.", stack: true },
      { name: "InThai", title: "In Thai", text: "Vowels and tone marks are written together with their letter. This one also chirps.", stack: true },
    ],
    parts: ["DialogueBox"],
    types: ["DialogueChoice"],
    tips: ["The box only shows one line. Keep the story in an object or a list, as in the first example.", "With reduced motion all words are there at once.", "For one short line without a story, use a Speech Bubble."],
    keyboard: "Enter skips, then goes on. The focus moves to the first answer when the answers come.",
    reader: "Reads the whole line at once, without waiting for the letters.",
  },
  leaderboard: {
    examples: [
      { name: "Basic", title: "Basic", text: "Race a few times as Mali. Rows change places, and the steps too.", stack: true },
      { name: "FarDown", title: "Far down", text: "If you are not among the rows that show, yours comes last with its real place.", stack: true },
    ],
    parts: ["Leaderboard"],
    types: ["Player"],
    tips: ["It sorts by points. Players with the same points share a place.", "With fewer than three players the steps make way for a plain list."],
    reader: "One place after the other, from the first on: “Place 1, Nak, 2,480”.",
  },
  "result-card": {
    examples: [
      { name: "Basic", title: "All stars", text: "Press Again to see it once more.", stack: true },
      { name: "Almost", title: "One star", text: "Say what is missing, so people know what to try.", stack: true },
      { name: "Lost", title: "No stars", text: "It gets quiet: no rays, no confetti, no sound.", stack: true },
    ],
    parts: ["ResultCard"],
    tips: ["The stars stand over the edge, so leave a little room on top.", "Give it a new key for every round, and it plays again.", "It is only the card. Put it in a Dialog if it should cover the game."],
    keyboard: "Move the focus to the first button when the card comes up.",
    reader: "Reads the stars as “3 of 3 stars”, and the points once, without counting.",
  },
  "egg-machine": {
    examples: [
      { name: "Basic", title: "Basic", text: "Turn the knob, then press the egg. A rare one brings paper bits.", stack: true },
      { name: "WithPrice", title: "What it costs", text: "Without a coin the knob is stuck.", stack: true },
      { name: "InThai", title: "In another language", stack: true },
    ],
    parts: ["EggMachine"],
    types: ["EggPrize"],
    tips: ["Decide on your server what is in the egg. onTurn can wait for the answer, and the machine rattles until it is there.", "Say how likely each prize is when people pay for a turn. In some countries that is the law."],
    keyboard: "Enter turns the knob, opens the egg and turns again. The focus goes along.",
    reader: "Says that an egg is there, then what was in it and how rare it is.",
  },
  "lucky-wheel": {
    examples: [
      { name: "Basic", title: "Basic", text: "It slows down on the slice that onSpin gives back.", stack: true },
      { name: "Waiting", title: "Waiting for the answer", text: "It keeps turning for as long as your server thinks.", stack: true },
      { name: "Many", title: "Many slices", text: "Up to twelve, when the words are short.", stack: true },
      { name: "InThai", title: "In another language", stack: true },
    ],
    parts: ["LuckyWheel"],
    types: ["WheelSlice"],
    tips: ["Up to eight slices can still be read on a phone. For many names use Name Roller.", "All slices look the same size. When the chances are not the same, say so next to the wheel."],
    keyboard: "Enter or Space on the button in the middle.",
    reader: "The slices are a list. When it stands still, the prize is said once.",
  },
  "scratch-card": {
    examples: [
      { name: "Basic", title: "Basic", text: "Half of it is enough, then the rest falls off.", stack: true },
      { name: "Words", title: "Only words", text: "Anything can be under it. The button does the same as scratching.", stack: true },
    ],
    parts: ["ScratchCard"],
    tips: ["What is under the foil is in the page from the start. Decide on your server what somebody wins, and do not trust the page.", "For another card give it another key."],
    keyboard: "The button under the card shows it all. Then the focus is on what was hidden.",
    reader: "What is under the foil is not read before it is gone.",
    touch: "A finger on the foil scratches and does not scroll the page, so leave some room next to it.",
  },
  "memory-game": {
    examples: [
      { name: "Basic", title: "Basic", text: "The cards are mixed when you turn the first one.", stack: true },
      { name: "Small", title: "A small one", text: "Three pairs, for small children or a short wait.", stack: true },
    ],
    parts: ["MemoryGame"],
    types: ["MemoryPair"],
    tips: ["Take pictures that differ in shape, not only in color.", "Six pairs are good for a minute or two."],
    keyboard: "One Tab stop. The arrow keys walk from card to card, Enter turns one.",
    reader: "A card is read with its number, and with its name once it is turned.",
  },
  "catch-game": {
    examples: [
      { name: "Basic", title: "Basic", text: "Thirty seconds and a toy hammer. Hit the chicks and leave the chilies alone.", stack: true },
      { name: "Calm", title: "A calm one", text: "Fewer holes, more time, and no hammer. tool takes any picture, or null.", stack: true },
    ],
    parts: ["CatchGame"],
    tips: ["Use pace calm for children, and for everybody who needs a little longer.", "It is a game of being quick. Never put something people need behind it."],
    keyboard: "The keys 1 to 9 hit at once. Or walk with the arrow keys and press Enter.",
    reader: "The hole you are on says when somebody is there, and the score is said at the end. It stays hard to play without seeing it.",
  },
  dice: {
    examples: [
      { name: "Basic", title: "Basic", text: "Every number is as likely as the others.", stack: true },
      { name: "One", title: "One die", stack: true },
      { name: "Yours", title: "Your own numbers", text: "onRoll can ask your server, so everybody at the table sees the same.", stack: true },
    ],
    parts: ["Dice"],
    tips: ["When something is at stake, roll on your server and give the numbers to onRoll."],
    reader: "The numbers and what they are together are said once.",
  },
} satisfies Record<string, ComponentDoc>;
