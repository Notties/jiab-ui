import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { Label } from "./label";
import { RadioGroup } from "./options";
import { Select } from "./select";
import { TextArea, TextInput } from "./text-field";

const options = [{ value: "a", label: "A" }];
const labelOf = (html: string) => html.match(/<(label|span)[^>]*data-jiab="label".*?<\/\1>/s)![0];

describe("label", () => {
  test("names a control, or a group without pointing at one", () => {
    expect(renderToStaticMarkup(<Label htmlFor="x">Name</Label>)).toMatch(/^<label data-jiab="label" [^>]*for="x">Name<\/label>$/);
    expect(renderToStaticMarkup(<Label as="span" id="g">Names</Label>)).toMatch(/^<span data-jiab="label" [^>]*id="g">Names<\/span>$/);
  });

  test("required adds a silent star, optional adds a word that is read", () => {
    expect(renderToStaticMarkup(<Label required>Name</Label>)).toMatch(/Name<span aria-hidden="true"[^>]*> \*<\/span>/);
    expect(renderToStaticMarkup(<Label optional>Name</Label>)).toContain(" (optional)");
    expect(renderToStaticMarkup(<Label optional="ไม่ใส่ก็ได้">ชื่อ</Label>)).toMatch(/^<label data-jiab="label" lang="th".*<span lang="th"[^>]*> \(ไม่ใส่ก็ได้\)/);
  });

  test("fields show the star by themselves, and still tell the browser", () => {
    for (const required of [true, false]) {
      const fields = [<TextInput key="t" label="Name" required={required} />, <Select key="s" label="Name" options={options} required={required} />, <RadioGroup key="r" label="Name" options={options} required={required} />];
      for (const field of fields) expect(labelOf(renderToStaticMarkup(field)).includes("*")).toBe(required);
    }
    expect(renderToStaticMarkup(<TextInput label="Name" required />)).toMatch(/<input[^>]* required=""/);
  });

  test("inside a field there is still one label, and it still names the control", () => {
    for (const field of [<TextInput key="t" id="x" label="Name" labelInside />, <TextArea key="a" id="x" label="Name" labelInside />]) {
      const html = renderToStaticMarkup(field);
      expect(html.match(/data-jiab="label"/g)).toHaveLength(1);
      expect(labelOf(html)).toContain('for="x"');
      // CSS sees an empty field by its placeholder, so there always is one
      expect(html).toContain('placeholder=" "');
    }
    const select = renderToStaticMarkup(<Select id="x" label="Name" options={options} labelInside />);
    expect(select).toContain(`aria-labelledby="${labelOf(select).match(/ id="([^"]+)"/)![1]} x-value"`);
  });
});
