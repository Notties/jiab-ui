import { Fragment, type ReactNode } from "react";

const kinds = {
  comment: "text-white/70 italic",
  string: "text-go",
  tag: "text-special",
  word: "text-common",
  name: "text-coin",
  number: "text-rare",
} as const;

// Order matters: the first group that matches wins. Words inside JSX text must not light up, so keywords only count where code puts them.
const token = new RegExp(
  [
    /(?<comment>\{\/\*[\s\S]*?\*\/\}|\/\*[\s\S]*?\*\/|(?<![:\w])\/\/[^\n]*|^# [^\n]*)/,
    /(?<string>"(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\.)*`|(?<=[=({,:?[]\s*)'(?:[^'\\\n]|\\.)*')/,
    /(?<tag>(?<=<\/?)[A-Za-z][\w.]*(?=[\s>/]))/,
    /(?<word>^\s*(?:import|export|return|const|let|if|else)\b|\b(?:const|function|await|async|typeof|return)\b(?=[\s(])|\bfrom(?= ")|(?<=export )default\b|@(?:import|source|theme|utility)\b)/,
    /(?<name>\b[a-zA-Z][\w-]*(?==["{])|(?<![\w-])--[\w-]+)/,
    /(?<number>(?<![\w#."-])\d[\d_.]*\b|\b(?:true|false|null|undefined)\b(?=[;,)}\s]))/,
  ].map((r) => r.source).join("|"),
  "gm",
);

/** Colors code. Small on purpose: it knows the TSX, CSS and shell lines on this site, not every language. */
export function highlight(code: string): ReactNode[] {
  const out: ReactNode[] = [];
  let at = 0;
  for (const match of code.matchAll(token)) {
    const [kind, text] = Object.entries(match.groups!).find(([, value]) => value !== undefined) as [keyof typeof kinds, string];
    if (match.index > at) out.push(<Fragment key={at}>{code.slice(at, match.index)}</Fragment>);
    out.push(<span key={`${kind}${match.index}`} className={kinds[kind]}>{text}</span>);
    at = match.index + text.length;
  }
  out.push(<Fragment key="end">{code.slice(at)}</Fragment>);
  return out;
}
