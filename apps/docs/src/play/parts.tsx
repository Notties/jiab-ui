import { createElement, type ComponentType, type ReactNode } from "react";

/** A piece of an example. It is drawn on the page and written down as code from the same description, so the two never differ. */
export interface Part {
  name: string;
  props: Record<string, unknown>;
  children: (Part | string)[];
}

/** Code that cannot be read back from its value, such as a function. */
export class Written {
  constructor(readonly code: string, readonly value: unknown) {}
}

const isPart = (value: unknown): value is Part => typeof value === "object" && value !== null && "name" in value && "props" in value;

/** Props that are false or undefined are left out, so the code only says what is not normal. */
export function part(name: string, props: Record<string, unknown> = {}, ...children: (Part | string | false | undefined)[]): Part {
  return {
    name,
    props: Object.fromEntries(Object.entries(props).filter(([, value]) => value !== undefined && value !== false)),
    children: children.filter((child): child is Part | string => Boolean(child)),
  };
}

type Kit = Record<string, ComponentType<never>>;

export function draw(node: Part | string, kit: Kit, key?: number): ReactNode {
  if (typeof node === "string") return node;
  const Component = kit[node.name];
  if (!Component) throw new Error(`${node.name} is not in the kit`);
  const props = Object.fromEntries(Object.entries(node.props).map(([name, value]) => [name, value instanceof Written ? value.value : isPart(value) ? draw(value, kit) : value]));
  return createElement(Component, { ...props, key } as never, ...node.children.map((child, i) => draw(child, kit, i)));
}

const wide = 72;
const indent = (code: string) => code.replace(/^(?=.)/gm, "  ");

function prop(name: string, value: unknown) {
  if (value === true) return name;
  if (typeof value === "string" && !/["\\\n]/.test(value)) return `${name}="${value}"`;
  if (value instanceof Written) return `${name}={${value.code}}`;
  return `${name}={${isPart(value) ? write(value) : JSON.stringify(value)}}`;
}

/** Words between tags. Braces and tags in them would be read as code. */
const words = (text: string) => (/[{}<>]/.test(text) ? `{${JSON.stringify(text)}}` : text);

export function write(node: Part | string): string {
  if (typeof node === "string") return words(node);
  const { name, children } = node.name === "Art" ? { name: "img", children: [] } : node;
  const given = node.name === "Art" ? { src: `/art/${String(node.props.name)}.svg`, alt: "" } : node.props;
  const props = Object.entries(given).map(([key, value]) => prop(key, value));
  const end = children.length ? ">" : " />";
  const line = `<${[name, ...props].join(" ")}${end}`;
  const open = line.length <= wide ? line : `<${name}\n${indent(props.join("\n"))}\n${end.trim()}`;
  if (!children.length) return open;
  const inside = children.map(write);
  const short = `${open}${inside.join("")}</${name}>`;
  return children.length === 1 && short.length <= wide && !short.includes("\n") ? short : `${open}\n${indent(inside.join("\n"))}\n</${name}>`;
}

/** Every name in the example, to write the import. */
export function namesIn(node: Part | string): string[] {
  if (typeof node === "string" || node.name === "Art") return [];
  return [...new Set([node.name, ...Object.values(node.props).filter(isPart).flatMap(namesIn), ...node.children.flatMap(namesIn)])];
}
