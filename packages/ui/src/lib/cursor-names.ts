/** Every cursor that CSS knows, except `auto` and `none`, which have no picture. The names are the ones of CSS. */
export const cursorGroups = {
  everyday: ["default", "pointer", "text", "vertical-text", "help", "context-menu"],
  waiting: ["progress", "wait"],
  dragging: ["grab", "grabbing", "move", "all-scroll", "copy", "alias", "no-drop", "not-allowed"],
  exact: ["crosshair", "cell", "zoom-in", "zoom-out"],
  resizing: [
    "col-resize", "row-resize", "ew-resize", "ns-resize", "nesw-resize", "nwse-resize",
    "n-resize", "ne-resize", "e-resize", "se-resize", "s-resize", "sw-resize", "w-resize", "nw-resize",
  ],
} as const;

export type CursorName = (typeof cursorGroups)[keyof typeof cursorGroups][number];
export const cursorNames: readonly CursorName[] = Object.values(cursorGroups).flat();
