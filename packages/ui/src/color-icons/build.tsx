// Writes icons.ts, the folder icons and the files in packages/ui/svg from drawings.ts. Run it with `bun run icons` after changing a drawing.
import { mkdir, readdir, rm } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { drawings } from "./drawings";
import { iconFile, iconModule, iconsModule, svgFile, svgName } from "./export";
import type { Drawing } from "./icon";

const svgFolder = fileURLToPath(new URL("../../svg/", import.meta.url));
const list = Object.entries(drawings) as [string, Drawing][];

const iconFolder = fileURLToPath(new URL("icons/", import.meta.url));
await mkdir(iconFolder, { recursive: true });
const icons = new Set(list.map(([name]) => `${iconFile(name)}.ts`));
for (const file of await readdir(iconFolder)) if (!icons.has(file)) await rm(iconFolder + file);
for (const [name, drawing] of list) await Bun.write(`${iconFolder}${iconFile(name)}.ts`, iconModule(name, drawing));
await Bun.write(new URL("icons.ts", import.meta.url), iconsModule(list.map(([name]) => name)));
for (const look of ["line", "sticker"] as const) {
  const folder = `${svgFolder}${look}/`;
  await mkdir(folder, { recursive: true });
  const wanted = new Set(list.map(([name]) => svgName(name)));
  for (const file of await readdir(folder)) if (file.endsWith(".svg") && !wanted.has(file)) await rm(folder + file);
  for (const [name, drawing] of list) await Bun.write(folder + svgName(name), svgFile(name, drawing, look));
}
console.log(`${list.length} color icons`);
