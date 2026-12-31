import type { DrawingName } from "./drawings";

/** The icons by subject, for a picker or a page that shows them all. */
export const colorIconGroups = {
  "Getting around": ["Home", "Search", "Settings", "Bell", "Chat", "Mail", "Calendar", "Clock", "User", "Users", "Pin", "Map", "Globe", "Flag", "Phone"],
  Actions: ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Refresh", "Download", "Upload", "Share", "Link", "Filter", "Play", "Pause", "Eye", "Copy", "Point"],
  Tools: ["Lock", "Unlock", "Key", "Trash", "Camera", "Picture", "Sound", "Music", "Headphones", "Pencil", "Palette", "Book", "Folder", "Shield", "Bulb", "List", "Broom", "Controls", "Bug", "Offline"],
  Software: ["Server", "Database", "Chip", "Queue", "Plug", "Browser", "Container", "Function", "Signpost", "Code", "Terminal", "Branch", "Chart", "Robot", "Bucket", "Wall"],
  Shop: ["Bag", "Basket", "Store", "Gift", "Box", "Tag", "Ticket", "Coin", "Cash", "Card", "Wallet", "Gem", "Truck", "GoldBar", "Voucher"],
  Answers: ["Check", "Cross", "Plus", "Minus", "Info", "Question", "Warning"],
  Fun: ["Heart", "Star", "Crown", "Trophy", "Medal", "Flame", "Bolt", "Chest", "Potion", "Balloon", "Rocket", "Dice", "Gamepad", "Smile"],
  Party: ["Popcorn", "Marshmallow", "Pot", "Campfire", "Clap", "Wave", "PartyPopper", "PartyHat", "Invite", "Door", "Seat", "Curtain", "Wand", "MysteryBox"],
  "Dress up": ["Shirt", "Pants", "Comb", "Glasses"],
  Gadgets: ["Tablet", "Laptop", "Tv", "Earbuds", "Watch", "Speaker", "PowerBank"],
  "At home": ["Fridge", "Washer", "Microwave", "RiceCooker", "AirFryer", "CoffeeMachine", "RobotVacuum", "AirPurifier", "Fan", "Blanket"],
  Trips: ["Suitcase", "Beach", "Motorbike", "Bicycle"],
  Food: ["Mango", "Strawberry", "Watermelon", "IceCream", "Cake", "Cookie", "Coffee", "Boba", "Snacks", "Tumbler"],
  Animals: ["Kitty", "Bunny", "Puppy", "Bear", "Chick", "Frog", "Paw"],
  Outside: ["Leaf", "Flower", "Tree", "Cloud", "Sun", "Moon", "Rainbow", "Umbrella"],
} as const satisfies Record<string, readonly DrawingName[]>;
