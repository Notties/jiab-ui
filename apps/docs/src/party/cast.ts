/** The people and prizes of the demo party. */
export type Friend = "otter" | "elephant" | "kitty" | "buffalo" | "duck" | "gecko";

export const friends: readonly { value: Friend; label: string; color: string }[] = [
  { value: "elephant", label: "Elephant", color: "#86c7ed" },
  { value: "kitty", label: "Kitty", color: "#86d2c1" },
  { value: "gecko", label: "Gecko", color: "#f8d179" },
  { value: "buffalo", label: "Buffalo", color: "#f9b1bb" },
  { value: "duck", label: "Duck", color: "#bdb1ee" },
  { value: "otter", label: "Otter", color: "#f9bd85" },
];
export const colorOf = (friend: Friend) => friends.find((f) => f.value === friend)!.color;

export interface Member {
  id: string;
  name: string;
  friend: Friend;
  /** Written on the box they brought. */
  number: string;
}

export const ME = "me";
export const MY_NUMBER = "04";
export const others: readonly Member[] = [
  { id: "taro", name: "Taro", friend: "buffalo", number: "01" },
  { id: "namfon", name: "น้ำฝน", friend: "kitty", number: "06" },
  { id: "jaew", name: "Jaew", friend: "duck", number: "02" },
  { id: "tokto", name: "Tokto", friend: "gecko", number: "05" },
  { id: "boonma", name: "Boonma", friend: "otter", number: "03" },
];

export const HOST = "Nak";
export const PARTY_NAME = "New Year Party";
export const ROOM_CODE = "NAK227";

export const prizes = [
  { id: "iPad", art: "tablet" },
  { id: "iPhone", art: "phone" },
] as const;
export const prizeArt = (id: string | undefined) => prizes.find((p) => p.id === id)?.art ?? "cup";
