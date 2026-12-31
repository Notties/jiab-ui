// Writes the pictures of the site and the art of the party island. Run it with `bun run art` after changing a drawing.
import { mkdir, readdir, rm } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { islandArt, sitePictures } from "./files";

const folder = fileURLToPath(new URL("../../../apps/docs/public/art/", import.meta.url));
await mkdir(folder, { recursive: true });
const pictures = sitePictures();
for (const file of await readdir(folder)) if (file.endsWith(".svg") && !(file.slice(0, -4) in pictures)) await rm(folder + file);
for (const [name, svg] of Object.entries(pictures)) await Bun.write(`${folder}${name}.svg`, svg);
await Bun.write(new URL("../../party-map/src/art.json", import.meta.url), `${JSON.stringify(islandArt(), null, 1)}\n`);
console.log(`${Object.keys(pictures).length} pictures and the island`);
