import { readFileSync } from "node:fs";
import { join } from "node:path";
import { snippet } from "./snippet";

/** The code of one example, read from the demo file while the page is built. */
export const demoCode = (file: string, name: string) => snippet(readFileSync(join(process.cwd(), "src/demos", `${file}.tsx`), "utf8"), name);
