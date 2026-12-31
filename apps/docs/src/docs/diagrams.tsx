import type { ComponentDoc } from "./component-doc";

export const diagrams = {
  "system-map": {
    examples: [
      { name: "Basic", title: "Basic", text: "Press play to follow an order, or press a card to read about it.", stack: true, wide: true },
      { name: "Bigger", title: "A bigger one", text: "Too wide for its place? It scrolls and follows the steps. Or see it all, or in full screen.", stack: true, wide: true },
      { name: "CanFail", title: "When it can fail", text: "A step with otherwise gets a choice: it works, or it fails. text on a link says what goes along it.", stack: true, wide: true },
      { name: "LookInside", title: "Look inside", text: "A card can hold a map of its own. count shows that there are more of the same.", stack: true, wide: true },
      { name: "GoingDown", title: "From top to bottom", text: "By default it goes to the right, and down where that is too wide.", stack: true, wide: true },
      { name: "Simple", title: "Only the picture", text: "Parts and links are enough. Every card finds its own place.", stack: true, wide: true },
      { name: "Trouble", title: "When something is wrong", text: "status marks a slow part, or one that is down. at puts a card where you want it.", stack: true, wide: true },
      { name: "InThai", title: "In Thai", text: "It is not only for servers. Any process works.", stack: true, wide: true },
    ],
    parts: ["SystemMap"],
    types: ["MapPart", "MapInside", "MapLink", "MapGroup", "MapStep"],
    tips: [
      "Up to about ten cards. Split a bigger system into two maps.",
      "The picture helps, but the name explains. Use the names your team uses.",
      "Keep parts and links outside of your component, or in useMemo, so the board is not planned again each time.",
      "On a phone the board scrolls sideways and follows the steps by itself.",
    ],
    keyboard: "Tab goes through the cards that can be pressed, the numbers on the roads, and the play buttons. Escape leaves full screen.",
    reader: "The cards are a list. Each one says its name, what it is, and where it goes to. Each step is said when it comes.",
    touch: "Swipe the board sideways when it is wider than the screen.",
  },
  sequence: {
    examples: [
      { name: "Basic", title: "Basic", text: "Who says what to whom, from top to bottom. answer makes the arrow dotted.", stack: true, wide: true },
      { name: "Blocks", title: "Only sometimes, and when it fails", text: "Calls with the same block get a frame. fail makes an arrow red.", stack: true, wide: true },
      { name: "InThai", title: "In Thai", text: "People can talk to each other too.", stack: true, wide: true },
    ],
    parts: ["Sequence"],
    types: ["SequencePart", "SequenceCall"],
    tips: [
      "Use System Map for what there is, and this for what happens between two of them.",
      "Four words or less on an arrow. The rest goes into text.",
      "Up to about ten calls. After that nobody remembers the first one.",
    ],
    keyboard: "Tab goes through the cards that can be pressed, the numbers on the arrows, and the play buttons. Escape leaves full screen.",
    reader: "Each number says who calls whom. Each step is said when it comes.",
    touch: "Swipe the board sideways when it is wider than the screen. It follows the steps by itself.",
  },
  flowchart: {
    examples: [
      { name: "Basic", title: "Basic", text: "Walk through it: press an answer below, or on the road.", stack: true, wide: true },
      { name: "GoingBack", title: "Back to a question", text: "A road may lead back. With direction auto it goes to the right where there is room.", stack: true, wide: true },
      { name: "InThai", title: "In Thai", text: "Not only for software.", stack: true, wide: true },
    ],
    parts: ["Flowchart"],
    types: ["FlowStep", "FlowLink"],
    tips: [
      "A question that has yes and no as answers is the easiest to follow.",
      "Every way should end somewhere. The end says what to do now.",
      "Three questions are plenty. Split a longer one into two.",
    ],
    keyboard: "Tab goes through the answers on the roads and below the board. After an answer, the next ones are focused. Escape leaves full screen.",
    reader: "Each step says where it leads to, and with which answer. The new step is said when you get there.",
    touch: "Answers are 48 px tall. On the roads they reach a little further than they look.",
  },
  "state-map": {
    examples: [
      { name: "Basic", title: "Basic", text: "Press what happens, and it goes to the next state.", stack: true, wide: true },
      { name: "ThereAndBack", title: "There and back", text: "Two moves between the same states share one road.", stack: true, wide: true },
      { name: "InThai", title: "In Thai", text: "The smallest one there is.", stack: true, wide: true },
    ],
    parts: ["StateMap"],
    types: ["MapState", "MapMove"],
    tips: [
      "Name a state by how it is, such as Paid. Name a move by what happens, such as Money comes in.",
      "Use color only for good, bad and waiting. The name says it too.",
      "If a move is missing here, it is often missing in the code as well.",
    ],
    keyboard: "Tab goes through the moves on the roads and below the board. After a move, the next ones are focused. Escape leaves full screen.",
    reader: "Each state says where it can go, and by what. The new state is said when it changes.",
  },
  "data-tables": {
    examples: [
      { name: "Basic", title: "Basic", text: "to draws a road to another table. Press a table, and its roads light up.", stack: true, wide: true },
      { name: "Simple", title: "Without types", text: "Names are enough to explain the idea.", stack: true, wide: true },
    ],
    parts: ["DataTables"],
    types: ["DataTable", "DataField"],
    tips: [
      "Show the fields that matter for the story. The rest is in the database.",
      "many means that many rows can point to the same one.",
      "For a table people read or sort, use Table.",
    ],
    keyboard: "Tab goes from table to table, Enter picks one. Escape leaves full screen.",
    reader: "Each table is a list of its fields. A field says if it is a key, and which table it points to.",
    touch: "The whole table can be pressed.",
  },
  layers: {
    examples: [
      { name: "Basic", title: "Basic", text: "What stands on what. Play it from top to bottom, or press a layer.", stack: true, wide: true },
      { name: "Simple", title: "Only the picture", text: "Your own colors, and nobody who explains it.", stack: true, wide: true },
      { name: "InThai", title: "In Thai", text: "Anything with layers works.", stack: true, wide: true },
    ],
    parts: ["Layers"],
    types: ["Layer", "LayerItem"],
    tips: ["Three to six layers. Each one only talks to the ones next to it.", "The top is what people see, the bottom is what everything stands on."],
    keyboard: "Tab goes from layer to layer, Enter picks one.",
    reader: "The layers are a numbered list from top to bottom. Each one says what is in it.",
  },
} satisfies Record<string, ComponentDoc>;
