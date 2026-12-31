import type { ReactNode, SVGProps } from "react";

export type IconProps = SVGProps<SVGSVGElement>;

/** Decorative by default. Give it a `title`-like name through the button or text next to it. */
function icon(name: string, art: ReactNode) {
  function Icon(props: IconProps) {
    return (
      <svg viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true" {...props}>
        {art}
      </svg>
    );
  }
  Icon.displayName = name;
  return Icon;
}

export const CheckIcon = /* @__PURE__ */ icon("CheckIcon", <><path d="M4.5 12.5L10 18L19.5 7" fill="none" stroke="currentColor" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round"/></>);
export const CloseIcon = /* @__PURE__ */ icon("CloseIcon", <><path d="M6 6L18 18M18 6L6 18" fill="none" stroke="currentColor" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round"/></>);
export const UndoIcon = /* @__PURE__ */ icon("UndoIcon", <><path d="M5 9H14.5a5 5 0 0 1 0 10H9M9 4.5L4.5 9L9 13.5" fill="none" stroke="currentColor" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round"/></>);
export const PlusIcon = /* @__PURE__ */ icon("PlusIcon", <><path d="M12 5V19M5 12H19" fill="none" stroke="currentColor" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round"/></>);
export const MinusIcon = /* @__PURE__ */ icon("MinusIcon", <><path d="M5 12H19" fill="none" stroke="currentColor" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round"/></>);
export const HeartIcon = /* @__PURE__ */ icon("HeartIcon", <><path d="M12 21C3.5 15 2 11 3 7.6C4.4 3.4 9.6 3 12 7C14.4 3 19.6 3.4 21 7.6C22 11 20.5 15 12 21z" fill="currentColor"/></>);
export const HeartOutlineIcon = /* @__PURE__ */ icon("HeartOutlineIcon", <><path d="M12 19.5C5 14.5 4 11 4.7 8.3C5.8 5 10 4.8 12 8.4C14 4.8 18.2 5 19.3 8.3C20 11 19 14.5 12 19.5z" fill="none" stroke="currentColor" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round"/></>);
export const BagIcon = /* @__PURE__ */ icon("BagIcon", <><path d="M5.5 9H18.5L20 20H4z" fill="none" stroke="currentColor" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round"/><path d="M8.5 9C8.5 3.4 15.5 3.4 15.5 9" fill="none" stroke="currentColor" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round"/></>);
export const GearIcon = /* @__PURE__ */ icon("GearIcon", <><path d="M12 3V5.5M12 18.5V21M3 12H5.5M18.5 12H21M5.6 5.6L7.4 7.4M16.6 16.6L18.4 18.4M18.4 5.6L16.6 7.4M7.4 16.6L5.6 18.4" fill="none" stroke="currentColor" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round"/><circle cx="12" cy="12" r="4.4" fill="none" stroke="currentColor" strokeWidth={3.2}/></>);
export const SoundIcon = /* @__PURE__ */ icon("SoundIcon", <><path d="M3 9.5H7L12.5 5V19L7 14.5H3z" fill="currentColor"/><path d="M16 9.5Q17.8 12 16 14.5M19 6.8Q22.4 12 19 17.2" fill="none" stroke="currentColor" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round"/></>);
export const MuteIcon = /* @__PURE__ */ icon("MuteIcon", <><path d="M3 9.5H7L12.5 5V19L7 14.5H3z" fill="currentColor"/><path d="M16.5 9.5L21.5 14.5M21.5 9.5L16.5 14.5" fill="none" stroke="currentColor" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round"/></>);
export const LockIcon = /* @__PURE__ */ icon("LockIcon", <><path d="M5 11.5Q5 10 6.5 10H17.5Q19 10 19 11.5V19.5Q19 21 17.5 21H6.5Q5 21 5 19.5z" fill="currentColor"/><path d="M8 10V8a4 4 0 0 1 8 0V10" fill="none" stroke="currentColor" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round"/></>);
export const BoltIcon = /* @__PURE__ */ icon("BoltIcon", <><path d="M14 2L4.5 13.5H11L9.5 22L19.5 10H12.8z" fill="currentColor"/></>);
export const DropIcon = /* @__PURE__ */ icon("DropIcon", <><path d="M12 2.5C16 8 19 11.5 19 15A7 7 0 0 1 5 15C5 11.5 8 8 12 2.5z" fill="currentColor"/></>);
export const StarIcon = /* @__PURE__ */ icon("StarIcon", <><path d="M12 2.2L15 8.6L22 9.4L16.9 14.2L18.3 21.2L12 17.7L5.7 21.2L7.1 14.2L2 9.4L9 8.6z" fill="currentColor"/></>);
export const MoonIcon = /* @__PURE__ */ icon("MoonIcon", <><path d="M14.5 3A9.3 9.3 0 1 0 21 15.5A7.6 7.6 0 0 1 14.5 3z" fill="currentColor"/></>);
export const SunIcon = /* @__PURE__ */ icon("SunIcon", <><path d="M12 2.5V4M12 20V21.5M2.5 12H4M20 12H21.5M5.3 5.3L6.3 6.3M17.7 17.7L18.7 18.7M18.7 5.3L17.7 6.3M6.3 17.7L5.3 18.7" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round"/><circle cx="12" cy="12" r="4.6" fill="currentColor"/></>);
export const UserIcon = /* @__PURE__ */ icon("UserIcon", <><circle cx="12" cy="7.5" r="4.5" fill="currentColor"/><path d="M3.5 21C3.5 11.5 20.5 11.5 20.5 21z" fill="currentColor"/></>);
export const UsersIcon = /* @__PURE__ */ icon("UsersIcon", <><circle cx="9" cy="8" r="4" fill="currentColor"/><path d="M1.5 20.5C1.5 11.5 16.5 11.5 16.5 20.5z" fill="currentColor"/><circle cx="17" cy="8.5" r="3.2" fill="currentColor"/><path d="M18.6 20.5H22.5C22.5 14.5 18.5 12.8 16 13.6Q18.6 16 18.6 20.5z" fill="currentColor"/></>);
export const EyeIcon = /* @__PURE__ */ icon("EyeIcon", <><path d="M2.5 12Q12 1.5 21.5 12Q12 22.5 2.5 12z" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round"/><circle cx="12" cy="12" r="3.4" fill="currentColor"/></>);
export const EyeClosedIcon = /* @__PURE__ */ icon("EyeClosedIcon", <><path d="M4.5 9Q12 18.5 19.5 9M7 13L5.5 15.5M12 14.5V17.5M17 13L18.5 15.5" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round"/></>);
export const ExclamationIcon = /* @__PURE__ */ icon("ExclamationIcon", <><path d="M12 4V13.5M12 19.5V19.6" fill="none" stroke="currentColor" strokeWidth={4.4} strokeLinecap="round" strokeLinejoin="round"/></>);
export const CopyIcon = /* @__PURE__ */ icon("CopyIcon", <><path d="M9 9.5Q9 8 10.5 8H19Q20.5 8 20.5 9.5V19Q20.5 20.5 19 20.5H10.5Q9 20.5 9 19zM5 15.5Q3.5 15.5 3.5 14V5Q3.5 3.5 5 3.5H13.5Q15 3.5 15 5" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round"/></>);
export const CalendarIcon = /* @__PURE__ */ icon("CalendarIcon", <><path d="M4 8.5Q4 5.5 7 5.5H17Q20 5.5 20 8.5V17.5Q20 20.5 17 20.5H7Q4 20.5 4 17.5zM8 3V7M16 3V7M4.5 11H19.5" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round"/></>);
export const RepeatIcon = /* @__PURE__ */ icon("RepeatIcon", <><path d="M19.5 12A7.5 7.5 0 1 1 17 6.4M17.5 2.5V7H13" fill="none" stroke="currentColor" strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round"/></>);
export const PenIcon = /* @__PURE__ */ icon("PenIcon", <><path d="M5 19L6 14.5L15.5 5Q17 3.5 18.7 5.2Q20.4 7 19 8.5L9.5 18z" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round"/></>);
export const CrownIcon = /* @__PURE__ */ icon("CrownIcon", <><path d="M3 7.5Q3 6 4.5 7L8.5 10L11 5Q12 3.5 13 5L15.5 10L19.5 7Q21 6 21 7.5L19.3 17Q19 18.5 17.5 18.5H6.5Q5 18.5 4.7 17z" fill="currentColor"/></>);
export const PinIcon = /* @__PURE__ */ icon("PinIcon", <><path d="M12 2C7.5 2 4.5 5.3 4.5 9.3C4.5 14.5 10.5 20.5 11.3 21.3Q12 22 12.7 21.3C13.5 20.5 19.5 14.5 19.5 9.3C19.5 5.3 16.5 2 12 2zM12 12.3A3 3 0 1 1 12 6.3A3 3 0 1 1 12 12.3z" fill="currentColor" fillRule="evenodd"/></>);
export const ClockIcon = /* @__PURE__ */ icon("ClockIcon", <><path d="M12 7V12L15.5 14" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round"/><path d="M12 3.5a8.5 8.5 0 1 0 .01 0z" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round"/></>);
export const ChevronDownIcon = /* @__PURE__ */ icon("ChevronDownIcon", <><path d="M5 9L12 16L19 9" fill="none" stroke="currentColor" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round"/></>);
export const ChevronLeftIcon = /* @__PURE__ */ icon("ChevronLeftIcon", <><path d="M15 5L8 12L15 19" fill="none" stroke="currentColor" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round"/></>);
export const ChevronRightIcon = /* @__PURE__ */ icon("ChevronRightIcon", <><path d="M9 5L16 12L9 19" fill="none" stroke="currentColor" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round"/></>);
export const ArrowLeftIcon = /* @__PURE__ */ icon("ArrowLeftIcon", <><path d="M20 12H5M11 5.5L4.5 12L11 18.5" fill="none" stroke="currentColor" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round"/></>);
export const TextIcon = /* @__PURE__ */ icon("TextIcon", <><path d="M4 6H20M4 12H20M4 18H13" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round"/></>);
export const GiftIcon = /* @__PURE__ */ icon("GiftIcon", <><path d="M4.5 12V18Q4.5 20.5 7 20.5H17Q19.5 20.5 19.5 18V12M3.5 8.5H20.5V12H3.5zM12 8.5V20.5M12 8.5Q6 8.5 7.5 5Q9.5 2 12 8.5Q14.5 2 16.5 5Q18 8.5 12 8.5" fill="none" stroke="currentColor" strokeWidth={2.3} strokeLinecap="round" strokeLinejoin="round"/></>);
export const TicketIcon = /* @__PURE__ */ icon("TicketIcon", <><path d="M4 8Q4 6.5 5.5 6.5H18.5Q20 6.5 20 8V10Q18 10.5 18 12Q18 13.5 20 14V16Q20 17.5 18.5 17.5H5.5Q4 17.5 4 16V14Q6 13.5 6 12Q6 10.5 4 10zM13.5 10V14" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round"/></>);
export const MoreIcon = /* @__PURE__ */ icon("MoreIcon", <><circle cx="5" cy="12" r="2.6" fill="currentColor"/><circle cx="12" cy="12" r="2.6" fill="currentColor"/><circle cx="19" cy="12" r="2.6" fill="currentColor"/></>);
export const KeyboardIcon = /* @__PURE__ */ icon("KeyboardIcon", <><path d="M3 7.5Q3 5 5.5 5H18.5Q21 5 21 7.5V16.5Q21 19 18.5 19H5.5Q3 19 3 16.5zM8 15.5H16M7 9.5H7.2M12 9.5H12.2M17 9.5H17.2" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round"/></>);
export const ListenIcon = /* @__PURE__ */ icon("ListenIcon", <><path d="M4 9.5V14.5H7.5L12 18.5V5.5L7.5 9.5zM15.5 9Q17.5 12 15.5 15M18.5 6.5Q22 12 18.5 17.5" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round"/></>);
export const TouchIcon = /* @__PURE__ */ icon("TouchIcon", <><path d="M9 12V5.5a1.8 1.8 0 0 1 3.6 0V11M12.6 10.5a1.7 1.7 0 0 1 3.4 0V12M16 11.5a1.7 1.7 0 0 1 3.4 0V15Q19.4 21 13.5 21Q9.5 21 7.5 17.5L4.8 13.2Q5.5 10.8 9 14.5" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"/></>);
export const BinIcon = /* @__PURE__ */ icon("BinIcon", <><path d="M4 6.5H20M9 6V4H15V6M6 7L7 19Q7.2 20.5 8.7 20.5H15.3Q16.8 20.5 17 19L18 7M10 11V16M14 11V16" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round"/></>);
export const CameraIcon = /* @__PURE__ */ icon("CameraIcon", <><path d="M3.5 9.5Q3.5 7 6 7H7.8L9.3 4.8H14.7L16.2 7H18Q20.5 7 20.5 9.5V16.5Q20.5 19 18 19H6Q3.5 19 3.5 16.5z" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round"/><circle cx="12" cy="13" r="3.3" fill="none" stroke="currentColor" strokeWidth={2.6}/></>);
export const MenuIcon = /* @__PURE__ */ icon("MenuIcon", <><path d="M4.5 6.5H19.5M4.5 12H19.5M4.5 17.5H19.5" fill="none" stroke="currentColor" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round"/></>);
export const InfoIcon = /* @__PURE__ */ icon("InfoIcon", <><path d="M12 11.5V18.5" fill="none" stroke="currentColor" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round"/><circle cx="12" cy="5.8" r="2.1" fill="currentColor"/></>);
export const SearchIcon = /* @__PURE__ */ icon("SearchIcon", <><circle cx="10.5" cy="10.5" r="6" fill="none" stroke="currentColor" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round"/><path d="M15.2 15.2L20 20" fill="none" stroke="currentColor" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round"/></>);
export const TableIcon = /* @__PURE__ */ icon("TableIcon", <><path d="M6.500 4.500H17.500a2 2 0 0 1 2 2V17.500a2 2 0 0 1 -2 2H6.500a2 2 0 0 1 -2 -2V6.500a2 2 0 0 1 2 -2zM4.500 10H19.500M10.500 10V19.500" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round"/></>);
export const SortIcon = /* @__PURE__ */ icon("SortIcon", <><path d="M8 9.500L12 5.500L16 9.500M8 14.500L12 18.500L16 14.500" fill="none" stroke="currentColor" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round"/></>);
export const GripIcon = /* @__PURE__ */ icon("GripIcon", <><circle cx="8.5" cy="5.5" r="2.2" fill="currentColor"/><circle cx="15.5" cy="5.5" r="2.2" fill="currentColor"/><circle cx="8.5" cy="12" r="2.2" fill="currentColor"/><circle cx="15.5" cy="12" r="2.2" fill="currentColor"/><circle cx="8.5" cy="18.5" r="2.2" fill="currentColor"/><circle cx="15.5" cy="18.5" r="2.2" fill="currentColor"/></>);
export const ExpandIcon = /* @__PURE__ */ icon("ExpandIcon", <><path d="M4.5 9V4.5H9M15 4.5H19.5V9M19.5 15V19.5H15M9 19.5H4.5V15" fill="none" stroke="currentColor" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round"/></>);
