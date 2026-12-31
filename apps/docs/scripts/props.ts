/**
 * Reads the props of every component from its TypeScript types and comments: `bun run props`.
 * With --check it writes nothing and fails when the tables are out of date or a prop has no description.
 * The props tables on the site come from src/docs/props.json, so a description belongs in the component, not in the docs.
 */
import { join, resolve } from "node:path";
import ts from "typescript";
import { common, inherited, shortTypes } from "./props-notes";

export interface PropRow {
  name: string;
  type: string;
  required?: true;
  default?: string;
  text: string;
}

const root = resolve(import.meta.dir, "../../..");
const entry = join(root, "packages/ui/src/index.ts").replaceAll("\\", "/");
export const propsFile = join(root, "apps/docs/src/docs/props.json");

export function readProps() {
  const config = ts.parseJsonConfigFileContent(ts.readConfigFile(join(root, "packages/ui/tsconfig.json"), ts.sys.readFile).config, ts.sys, join(root, "packages/ui"));
  const program = ts.createProgram([entry], config.options);
  const checker = program.getTypeChecker();
  const missing: string[] = [];
  const out: Record<string, PropRow[]> = {};

  const typeText = (owner: string, prop: ts.Symbol, at: ts.Node) => {
    const short = shortTypes[`${owner}.${prop.name}`];
    if (short) return short;
    const full = checker.getTypeOfSymbolAtLocation(prop, at);
    const type = checker.getNonNullableType(full);
    const orNull = full.isUnion() && full.types.some((t) => t.flags & ts.TypeFlags.Null) ? " | null" : "";
    const print = (t: ts.Type) => checker.typeToString(t, undefined, ts.TypeFormatFlags.NoTruncation);
    const declared = prop.valueDeclaration && ts.isPropertySignature(prop.valueDeclaration) ? prop.valueDeclaration.type?.getText().replace(/\s+/g, " ") : undefined;
    if (print(type).includes("Promise<AwaitedReactNode>")) return "ReactNode";
    if (declared?.startsWith('"')) return declared;
    // lists of plain words are written out, everything else reads best the way it was declared
    if (type.isUnion() && type.types.every((t) => t.isStringLiteral() || t.isNumberLiteral())) return type.types.map(print).join(" | ") + orNull;
    if (declared?.includes("(string & {})") && type.isUnion()) return [...type.types.filter((t) => t.isStringLiteral()).map(print), "string"].join(" | ");
    if (declared?.startsWith("Partial<typeof")) return `{ ${type.getProperties().map((p) => `${p.name}?`).join(", ")} }`;
    if (declared?.startsWith("ReactElement<")) return "ReactElement";
    const words = declared && !/\bO\[\]/.test(declared) ? declared : print(type) + orNull;
    return owner.startsWith("Table") ? words : words.replaceAll("<T>", "").replace(/\bT\b/g, "string");
  };

  const rows = (owner: string, props: readonly ts.Symbol[], at: ts.Node, defaults: Map<string, string>): PropRow[] =>
    props.flatMap((prop) => {
      const own = prop.declarations?.some((d) => d.getSourceFile().fileName.includes("packages/ui/src"));
      const extra = inherited[owner]?.[prop.name];
      if ((!own && !extra) || prop.name === "className") return [];
      const tags = Object.fromEntries(prop.getJsDocTags(checker).map((tag) => [tag.name, ts.displayPartsToString(tag.text)]));
      const text = extra ?? (ts.displayPartsToString(prop.getDocumentationComment(checker)).replace(/\s+/g, " ").trim() || common[prop.name] || "");
      if (!text) missing.push(`${owner}.${prop.name}`);
      const fallback = tags.default ?? defaults.get(prop.name);
      return [{
        name: prop.name,
        type: typeText(owner, prop, at),
        ...(prop.flags & ts.SymbolFlags.Optional ? {} : { required: true as const }),
        ...(fallback && fallback !== "false" && fallback !== "null" ? { default: fallback } : {}),
        text,
      }];
    }).sort((a, b) => Number(b.required ?? false) - Number(a.required ?? false));

  const library = checker.getSymbolAtLocation(program.getSourceFile(entry)!)!;
  for (const exported of checker.getExportsOfModule(library)) {
    const { name } = exported;
    const symbol = exported.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(exported) : exported;
    const place = symbol.declarations?.[0];
    if (!place || !/^[A-Z]/.test(name) || name.endsWith("Icon") || name.endsWith("Props") || name === "AddNamesResult") continue;
    if (ts.isInterfaceDeclaration(place)) {
      out[name] = rows(name, checker.getDeclaredTypeOfSymbol(symbol).getProperties(), place, new Map());
      continue;
    }
    const call = checker.getTypeOfSymbolAtLocation(symbol, place).getCallSignatures()[0];
    if (!call) continue;
    const [first] = call.parameters;
    out[name] = first ? rows(name, checker.getTypeOfSymbolAtLocation(first, place).getApparentProperties(), place, defaultsOf(place)) : [];
  }
  return { props: out, missing };
}

/** The values a component falls back to, from `{ size = "md" }`. */
function defaultsOf(place: ts.Declaration) {
  const found = new Map<string, string>();
  const make = ts.isVariableDeclaration(place) ? place.initializer : place;
  if (!make || !(ts.isFunctionDeclaration(make) || ts.isArrowFunction(make))) return found;
  const read = (pattern: ts.BindingName) => {
    if (!ts.isObjectBindingPattern(pattern)) return;
    for (const item of pattern.elements) if (item.initializer) found.set((item.propertyName ?? item.name).getText(), item.initializer.getText());
  };
  if (make.parameters[0]) read(make.parameters[0].name);
  // some take `props` first and unpack it in the body
  make.body?.forEachChild((line) => {
    if (ts.isVariableStatement(line)) for (const d of line.declarationList.declarations) if (d.initializer?.getText() === "props") read(d.name);
  });
  return found;
}

if (import.meta.main) {
  const { props, missing } = readProps();
  const text = `${JSON.stringify(props, null, 1)}\n`;
  if (process.argv.includes("--check")) {
    const old = (await Bun.file(propsFile).text()).replaceAll("\r\n", "\n") !== text;
    if (old) console.error("The props tables are out of date. Run: bun run props");
    if (old || missing.length) process.exitCode = 1;
  } else {
    await Bun.write(propsFile, text);
    console.log(`${Object.keys(props).length} tables written to ${propsFile}`);
  }
  if (missing.length) console.log(`No description yet:\n  ${missing.join("\n  ")}`);
}
