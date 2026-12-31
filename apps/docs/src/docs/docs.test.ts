import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import * as library from "@jiab-ui/react";
import { contrast, tokenNames } from "@jiab-ui/tokens";
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement, Fragment } from "react";
import { colorRoles } from "./colors";
import { componentDocs } from "./components";
import { highlight } from "./highlight";
import saved from "./props.json";
import { componentGroups, pageAt, pages, searchPages } from "./site";
import { soundTexts } from "./sounds";
import { importLine, snippet } from "./snippet";

const app = join(import.meta.dir, "../app/(docs)");
const demos = join(import.meta.dir, "../demos");
const slugs = componentGroups.flatMap((group) => group.pages.map((page) => page.href.split("/").at(-1)!));

describe("pages", () => {
  test("every page in the menu exists", () => {
    for (const { href } of pages) if (!href.startsWith("/components/")) expect([href, existsSync(join(app, href, "page.tsx"))]).toEqual([href, true]);
    expect(Object.keys(componentDocs).sort()).toEqual([...slugs].sort());
  });

  test("addresses are there once, and next and previous follow the menu", () => {
    expect(new Set(pages.map((p) => p.href)).size).toBe(pages.length);
    expect(pageAt("/docs").before).toBeUndefined();
    expect(pageAt("/components/button").before?.href).toBe("/components");
    expect(pageAt("/components/button").after?.href).toBe("/components/icon-button");
    expect(() => pageAt("/nope")).toThrow();
  });

  test("search finds pages by name and by what they are for", () => {
    const found = (text: string) => searchPages(text).map(({ page }) => page.title);
    expect(found("date")[0]).toBe("Date Picker");
    expect(found("navbar")).toEqual(["Nav Bar"]);
    expect(found("  lucky draw ")).toContain("Name List");
    expect(found("xyz")).toEqual([]);
    expect(found("")).toEqual(pages.map((page) => page.title));
    // the name counts more than a word in the text
    expect(found("menu")[0]).toBe("Menu");
    expect(found("icon").slice(0, 3)).toEqual(["Icon Button", "Color icons", "Line icons"]);
  });
});

describe("components", () => {
  const documented = new Set(Object.values(componentDocs).flatMap((doc) => [...doc.parts, ...(doc.hooks ?? [])]));

  test("everything the library exports has a page", () => {
    const elsewhere = ["JiabProvider", "useSound", "cn", "formatDate"];
    const missing = Object.keys(library).filter((name) => /^(use)?[A-Z]/.test(name) || name.startsWith("use")).filter((name) => !name.endsWith("Icon") && !documented.has(name) && !elsewhere.includes(name));
    expect(missing).toEqual([]);
    for (const name of documented) expect([name, name in library]).toEqual([name, true]);
  });

  test("every sound says what it is for, and the page counts them right", () => {
    expect(Object.keys(soundTexts).sort()).toEqual([...library.soundNames].sort());
    expect(new Set(library.soundNames).size).toBe(library.soundNames.length);
    expect(Object.values(soundTexts).filter((text) => !text)).toEqual([]);
    expect(pageAt("/docs/sound").page.text).toStartWith(`${library.soundNames.length} `);
  });

  test("every example is shown, has code, and its source file is there", () => {
    for (const [slug, doc] of Object.entries(componentDocs)) {
      const file = readFileSync(join(demos, `${slug}.tsx`), "utf8");
      const exported = [...file.matchAll(/^export (?:function|const) (\w+)/gm)].map((m) => m[1]!);
      expect([slug, doc.examples.map((e) => e.name)]).toEqual([slug, exported]);
      for (const name of exported) {
        const code = snippet(file, name);
        expect(code).toContain('from "@jiab-ui/react"');
        expect(code).not.toMatch(/DemoLink|<Art\b|from "@\/|className="demo/);
      }
      expect([slug, existsSync(join(import.meta.dir, "../../../../packages/ui/src/components", `${doc.file ?? slug}.tsx`))]).toEqual([slug, true]);
    }
  });

  test("no demo file is left without a page", () => {
    const others = ["icons", "invite-form", "fruit-shop", "little-quest", "sign-in", "prices", "profile", "dashboard"];
    expect(readdirSync(demos).map((f) => f.replace(".tsx", "")).filter((f) => !slugs.includes(f) && !others.includes(f))).toEqual([]);
  });

  test("every part and type has a props table, and every prop says what it does", () => {
    const tables: Record<string, { name: string; text: string }[]> = saved;
    for (const doc of Object.values(componentDocs)) for (const name of [...doc.parts, ...(doc.types ?? [])]) expect([name, name in tables]).toEqual([name, true]);
    expect(Object.entries(tables).flatMap(([name, rows]) => rows.filter((row) => !row.text).map((row) => `${name}.${row.name}`))).toEqual([]);
  });
});

test("every color role is explained, once", () => {
  const names = colorRoles.flatMap((group) => group.roles.map((role) => role.name));
  expect(new Set(names).size).toBe(names.length);
  expect(tokenNames.filter((name) => !names.includes(name))).toEqual([]);
});

describe("snippet", () => {
  const file = `"use client";
import { Button, Card, useToast } from "@jiab-ui/react";
import { useState } from "react";
import { Art } from "@/components/art";
import { DemoLink } from "@/components/demo-link";

const links = [
  { label: "Home" },
];

const unused = 1;

export function Plain() {
  return (
    <>
      <Button>One</Button>
      <Art name="mango" className="w-4" />
    </>
  );
}

export function WithState() {
  const [on, setOn] = useState(false);

  return <Card linkAs={DemoLink} links={links} onClick={() => setOn(!on)} />;
}
`;

  test("plain markup loses its wrapper and imports only what it uses", () => {
    expect(snippet(file, "Plain")).toBe(`import { Button } from "@jiab-ui/react";

<Button>One</Button>
<img src="/art/mango.svg" alt="" className="w-4" />`);
  });

  test("an example with state stays a component and brings its helpers", () => {
    expect(snippet(file, "WithState")).toBe(`import { Card } from "@jiab-ui/react";
import { useState } from "react";
import Link from "next/link";

const links = [
  { label: "Home" },
];

function WithState() {
  const [on, setOn] = useState(false);

  return <Card linkAs={Link} links={links} onClick={() => setOn(!on)} />;
}`);
  });

  test("a long import is spread over lines", () => {
    expect(importLine(["Menu", "MenuItem"], "@jiab-ui/react")).toBe('import { Menu, MenuItem } from "@jiab-ui/react";');
    const code = importLine(["Menu", "MenuItem", "MenuLink", "MenuChoice", "MenuSwitch", "MenuGroup", "MenuDivider"], "@jiab-ui/react");
    expect(code).toBe('import {\n  Menu, MenuItem, MenuLink, MenuChoice, MenuSwitch, MenuGroup,\n  MenuDivider,\n} from "@jiab-ui/react";');
  });

  test("a name that is not there is an error", () => {
    expect(() => snippet(file, "Nope")).toThrow("Nope");
  });
});

test("highlighting never changes the code", () => {
  const text = (code: string) => renderToStaticMarkup(createElement(Fragment, null, ...highlight(code))).replace(/<[^>]+>/g, "").replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&quot;", '"').replaceAll("&#x27;", "'").replaceAll("&amp;", "&");
  for (const slug of slugs) {
    const code = readFileSync(join(demos, `${slug}.tsx`), "utf8");
    expect(text(code)).toBe(code);
  }
  expect(renderToStaticMarkup(createElement(Fragment, null, ...highlight('import { A } from "a";')))).toContain('<span class="text-common">import</span>');
});

describe("surfaces", () => {
  const ui = join(import.meta.dir, "../../../../packages/ui/src");
  const css = readFileSync(join(ui, "styles.css"), "utf8") + readFileSync(join(ui, "surfaces.css"), "utf8");

  test("every ground, pattern and edge is on the page and in the readme", () => {
    const names = [...css.matchAll(/^@utility ((?:surface|pattern)-\w+|scalloped|torn|stamped|notched|stacked|sunken|slot) \{/gm)].map((m) => m[1]!);
    expect(names).toHaveLength(25);
    const page = readFileSync(join(app, "docs/surfaces/page.tsx"), "utf8"), readme = readFileSync(join(import.meta.dir, "../../../../README.md"), "utf8");
    for (const name of names) expect([name, page.includes(`"${name}"`) || page.includes(`>${name}<`), readme.includes(`\`${name}\``)]).toEqual([name, true, true]);
  });

  test("white text is readable on wood", () => {
    const [plain, more] = [...css.slice(css.indexOf("@utility surface-wood")).matchAll(/background: (#[0-9a-f]{6})/g)].map((m) => m[1] as `#${string}`);
    expect(contrast("#ffffff", plain!)).toBeGreaterThanOrEqual(4.5);
    expect(contrast("#ffffff", more!)).toBeGreaterThanOrEqual(7);
  });
});
