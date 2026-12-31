import * as library from "@jiab-ui/react";
import * as icons from "@jiab-ui/react/icons";
import { describe, expect, test } from "bun:test";
import { createElement, Fragment } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { componentDocs } from "../docs/components";
import { draw, namesIn, part, write, Written } from "./parts";
import { kit, playCode } from "./playground";
import * as popups from "./popups";
import { plays, startOf, type Values } from "./plays";

describe("write", () => {
  test("leaves out what is off, and writes the rest the way a person would", () => {
    expect(write(part("Button", { variant: "coin", loading: true, disabled: false, icon: part("PlusIcon"), step: 5 }, "Add"))).toBe('<Button variant="coin" loading icon={<PlusIcon />} step={5}>Add</Button>');
    expect(write(part("X", { a: 'say "hi"', b: new Written("() => {}", () => {}), c: null }))).toBe('<X a={"say \\"hi\\""} b={() => {}} c={null} />');
    expect(write(part("Tag", {}, "a {b} <c>"))).toBe('<Tag>{"a {b} <c>"}</Tag>');
    expect(write(part("Card", {}, part("Art", { name: "mango" }), false, "Mango"))).toBe('<Card>\n  <img src="/art/mango.svg" alt="" />\n  Mango\n</Card>');
  });

  test("a long tag puts every prop on a line of its own", () => {
    expect(write(part("TextInput", { label: "The name of the party", hint: "Friends see this on the invitation." }))).toBe('<TextInput\n  label="The name of the party"\n  hint="Friends see this on the invitation."\n/>');
  });
});

describe("plays", () => {
  /** The start, and every single thing changed once. */
  const tries = (slug: string): Values[] => {
    const start = startOf(plays[slug]!);
    return [start, ...plays[slug]!.controls.flatMap((c): Values[] => {
      if (c.kind === "switch") return [{ ...start, [c.name]: !c.start }];
      if (c.kind === "text") return [{ ...start, [c.name]: "" }, { ...start, [c.name]: 'A "word" {x} <b>' }];
      if (c.kind === "number") return [{ ...start, [c.name]: c.min }, { ...start, [c.name]: c.max }];
      return c.options.map((o) => ({ ...start, [c.name]: typeof o === "string" ? o : o[0] }));
    })];
  };

  test("each one belongs to a component and starts with something that can be picked", () => {
    for (const [slug, { controls }] of Object.entries(plays)) {
      expect(Object.keys(componentDocs)).toContain(slug);
      expect(new Set(controls.map((c) => c.name)).size).toBe(controls.length);
      for (const c of controls) if (c.kind === "choice") expect([slug, c.name, c.options.map((o) => (typeof o === "string" ? o : o[0])).includes(c.start)]).toEqual([slug, c.name, true]);
    }
  });

  test("everything can be drawn, and the code imports what it uses", () => {
    const { JiabProvider } = library;
    for (const slug of Object.keys(plays)) for (const values of tries(slug)) {
      const made = plays[slug]!.make(values);
      for (const name of namesIn(made)) expect([slug, name, name in library || name in icons]).toEqual([slug, name, true]);
      expect(renderToStaticMarkup(createElement(JiabProvider, null, createElement(Fragment, null, draw(made, { ...kit, ...popups } as typeof kit)))).length).toBeGreaterThan(20);
      const code = playCode(slug, values);
      expect(code).toStartWith("import {");
      expect(code).not.toMatch(/undefined|\[object|=\{false\}/);
    }
  });
});
