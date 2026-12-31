/**
 * Cuts one example out of a demo file, so the code on a page is the code that runs there.
 * A demo file keeps one blank line between its top-level parts and starts them at the line's edge.
 */
export function snippet(file: string, name: string): string {
  const [head = "", ...chunks] = file.replaceAll("\r\n", "\n").trim().split(/\n\n(?=\S)/);
  const nameOf = (chunk: string) => /^(?:export )?(?:async )?(?:function|const) (\w+)/.exec(chunk)?.[1] ?? "";
  const main = chunks.find((chunk) => chunk.startsWith("export ") && nameOf(chunk) === name);
  if (!main) throw new Error(`There is no example called ${name}`);

  // helpers it uses, and the helpers those use
  const used = new Set([main]);
  for (const chunk of used) {
    for (const other of chunks) if (!other.startsWith("export ") && has(chunk, nameOf(other))) used.add(other);
  }
  const helpers = chunks.filter((chunk) => chunk !== main && used.has(chunk));
  const body = [...helpers, markupOnly(main) ?? main.replace(/^export /, "")].join("\n\n").replace(/<Art name="([\w-]+)"/g, '<img src="/art/$1.svg" alt=""').replace(/<Art name=\{([\w.]+)\}/g, "<img src={`/art/${$1}.svg`} alt=\"\"").replace(/(<img [^>]*?) eager\b/g, "$1").replaceAll("DemoLink", "Link").replace(/useDemoPath\([^)]*\)/g, "usePathname()");
  const imports = importsFor(head, body);
  return [...(imports ? [imports] : []), body].join("\n\n");
}

const has = (code: string, word: string) => word !== "" && new RegExp(`\\b${word}\\b`).test(code);
const dedent = (code: string) => {
  const by = Math.min(...code.split("\n").filter((line) => line.trim()).map((line) => line.length - line.trimStart().length));
  return code.split("\n").map((line) => line.slice(by)).join("\n");
};

/** An example without state is clearer as plain markup. */
function markupOnly(chunk: string) {
  const markup = /^export function \w+\(\) \{\n  return \(\n([\s\S]*)\n  \);\n\}$/.exec(chunk)?.[1] ?? /^export function \w+\(\) \{\n  return (<.*>);\n\}$/.exec(chunk)?.[1];
  if (!markup) return null;
  const code = dedent(markup);
  return code.startsWith("<>\n") && code.endsWith("\n</>") ? dedent(code.slice(3, -4)) : code;
}

/** One import. Many names go on lines of their own, so nobody has to scroll sideways. */
export function importLine(names: readonly string[], from: string) {
  const line = `import { ${names.join(", ")} } from "${from}";`;
  if (line.length <= 76) return line;
  const rows = [""];
  for (const name of names) {
    if (`${rows.at(-1)} ${name},`.length > 72) rows.push("");
    rows[rows.length - 1] += ` ${name},`;
  }
  return `import {\n${rows.map((row) => ` ${row}`).join("\n")}\n} from "${from}";`;
}

function importsFor(head: string, body: string) {
  const lines = [...head.matchAll(/^import \{([^}]*)\} from "([^"]+)";$/gm)]
    .filter(([, , from]) => !from!.startsWith("@/"))
    .map(([, names, from]) => ({ from, names: names!.split(",").map((n) => n.trim()).filter((n) => has(body, n.replace(/^type /, ""))) }))
    .filter((line) => line.names.length > 0)
    .map((line) => importLine(line.names, line.from!));
  if (has(body, "usePathname")) lines.push('import { usePathname } from "next/navigation";');
  if (has(body, "Link")) lines.push('import Link from "next/link";');
  return lines.join("\n");
}
