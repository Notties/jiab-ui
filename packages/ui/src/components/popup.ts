/** Menus and selects: a light panel that springs out of the button that opened it. */
export const popupStyles = [
  "surface-paper jiab raised origin-(--transform-origin) rounded-[1.375rem] p-1.5 outline-none data-ending-style:opacity-0 data-starting-style:opacity-0",
  "moving:transition-[scale,translate,opacity] moving:duration-280 moving:ease-soft moving:data-ending-style:scale-95 moving:data-ending-style:duration-120 moving:data-ending-style:ease-out moving:data-starting-style:scale-80",
];

/** The picture of the row you are on leans over and grows a little. Goes on the box around it. */
export const rowPicture =
  "moving:*:gentle moving:in-data-highlighted:*:-rotate-8 moving:in-data-highlighted:*:scale-112";
