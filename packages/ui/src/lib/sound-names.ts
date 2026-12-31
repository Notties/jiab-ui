/** Every sound, sorted by what it is for. */
export const soundGroups = {
  press: ["tap", "link", "pick", "tab", "tick", "check", "uncheck", "on", "off"],
  write: ["type", "erase", "copy", "send", "snap"],
  move: ["grab", "drop", "add", "remove", "page", "sort"],
  open: ["open", "close", "pop", "tuck", "slide", "stow", "unfold", "fold"],
  news: ["toast", "bell", "step", "done", "success", "warning", "no"],
  party: ["coin", "shake", "claim", "reward", "gift", "confetti", "sparkle", "star", "heart", "level", "drum", "tada", "count", "go", "tear", "spin", "boing", "whistle", "clap", "scratch", "dice", "flip", "bonk"],
  nature: ["chirp", "cluck", "quack", "meow", "woof", "ribbit", "hoot", "buzz", "crack", "bubble", "drip", "splash", "wind"],
} as const;

export type SoundGroup = keyof typeof soundGroups;
export type SoundName = (typeof soundGroups)[SoundGroup][number];

/** The names of all sounds. */
export const soundNames: readonly SoundName[] = Object.values(soundGroups).flat();
