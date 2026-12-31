import { ColorIcon, type ColorIconProps } from "../color-icons/icon";
import { cursorDrawing, type CursorLook } from "../lib/cursor-art";
import type { CursorName } from "../lib/cursor-names";

export interface CursorPictureProps extends Omit<ColorIconProps, "look"> {
  /** Which cursor, by its name in CSS. */
  name: CursorName;
  /** `chick` has a small face on the arrow, `plain` has none. */
  look?: CursorLook;
}

/** One of the cursors as a picture, for a guide or a game that explains what the mouse does. */
export function CursorPicture({ name, look = "chick", tone, ...props }: CursorPictureProps) {
  return <ColorIcon drawing={cursorDrawing(name, look, tone)} tone={tone} viewBox="2 2 96 96" {...props} />;
}
