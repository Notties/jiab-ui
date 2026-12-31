import * as library from "@jiab-ui/react/line-icons";
import type { IconProps } from "@jiab-ui/react/line-icons";
import type { ComponentType } from "react";
import { CopyIconName } from "./copy-icon-name";

const icons = Object.entries(library) as [string, ComponentType<IconProps>][];

/** Every line icon. The pictures are drawn on the server, so the browser does not load all of them as code. */
export function LineIcons() {
  return (
    <ul className="grid grid-cols-[repeat(auto-fill,minmax(7rem,1fr))] gap-2">
      {icons.map(([name, Icon]) => (
        <li key={name}>
          <CopyIconName name={name}>
            <Icon className="size-8" />
            <span><span className="sr-only">Copy </span>{name.replace(/Icon$/, "").replace(/(?<=[a-z])(?=[A-Z])/g, " ")}</span>
          </CopyIconName>
        </li>
      ))}
    </ul>
  );
}
