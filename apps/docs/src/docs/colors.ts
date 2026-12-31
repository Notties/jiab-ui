import type { TokenName } from "@jiab-ui/tokens";

interface Role {
  name: TokenName;
  text: string;
}

export const colorRoles: readonly { id: string; title: string; text: string; roles: readonly Role[] }[] = [
  {
    id: "text",
    title: "Text and panels",
    text: "What most of a page is made of.",
    roles: [
      { name: "ink", text: "Text, name tags and dark buttons" },
      { name: "ink-soft", text: "Hints and second lines" },
      { name: "paper", text: "Cards, fields and quiet buttons" },
      { name: "panel", text: "Panels, dialogs and drawers" },
      { name: "panel-soft", text: "Rows and boxes inside a panel" },
      { name: "panel-deep", text: "Tags, hover and empty tracks" },
      { name: "yours", text: "The row or box that is about you" },
      { name: "dusk", text: "Behind faces and pictures" },
      { name: "bright", text: "What is chosen, such as the key under a tab" },
      { name: "dark", text: "Lines around drawings, and the ground of code. Dark at night too" },
    ],
  },
  {
    id: "edges",
    title: "Edges",
    text: "What makes things look solid.",
    roles: [
      { name: "edge", text: "The light line around raised things" },
      { name: "lip", text: "The solid lip below them" },
      { name: "outline", text: "The line around fields and boxes to tick" },
      { name: "focus", text: "The ring around what has focus" },
    ],
  },
  {
    id: "actions",
    title: "Actions",
    text: "The main color is for the one thing to do next.",
    roles: [
      { name: "main", text: "Main buttons and what is switched on" },
      { name: "main-lip", text: "The lip below them" },
      { name: "on-main", text: "Bold text on the main color, 19 px or more" },
      { name: "accent", text: "Links and small icons, clear enough for text" },
      { name: "bold", text: "A loud ground for white text of any size" },
      { name: "coin", text: "Money, and warnings" },
      { name: "go", text: "Yes, ready, done" },
      { name: "stop", text: "Counts, and what went wrong" },
      { name: "error", text: "Text of an error" },
      { name: "on-tone", text: "Text on coin, go, stop and the rarities" },
    ],
  },
  {
    id: "rarity",
    title: "Rarity",
    text: "For game items, or any three kinds of things. Special and rare always come with stars.",
    roles: [
      { name: "common", text: "The everyday one" },
      { name: "special", text: "One star" },
      { name: "rare", text: "Two stars" },
    ],
  },
  {
    id: "world",
    title: "World",
    text: "The sky and the hills behind a page, by day and in the evening.",
    roles: [
      { name: "sky-1", text: "Top of the sky" },
      { name: "sky-2", text: "Middle of the sky" },
      { name: "sky-3", text: "Where it meets the hills" },
      { name: "hill-1", text: "The hill far away" },
      { name: "hill-2", text: "The hill close by" },
      { name: "hill-3", text: "The ground" },
      { name: "hill-4", text: "The ground, further down" },
      { name: "night-1", text: "The top of an evening sky" },
      { name: "night-2", text: "The evening sky near the ground" },
    ],
  },
];
