import { basics } from "./basics";
import type { ComponentDoc } from "./component-doc";
import { diagrams } from "./diagrams";
import { forms } from "./forms";
import { game } from "./game";
import { party } from "./party";
import { web } from "./web";

export const componentDocs: Record<string, ComponentDoc> = { ...basics, ...forms, ...web, ...party, ...game, ...diagrams };
