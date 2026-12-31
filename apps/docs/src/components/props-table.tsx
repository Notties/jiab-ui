"use client";
import { Table, Tag } from "@jiab-ui/react";
import { Fragment } from "react";
import type { PropRow } from "../../scripts/props";

/** `a | b` may only break after a line, and a function after its arrow, never inside a word. */
const Type = ({ text }: { text: string }) => (
  <code className="font-mono text-[0.9375rem] text-ink-soft">
    {text.split(/(?<= \| | => )/).map((part, i) => <Fragment key={i}><span className={part.length < 28 ? "whitespace-nowrap" : undefined}>{part}</span>{" "}</Fragment>)}
  </code>
);

/** Text with `code` in it. */
const Words = ({ text }: { text: string }) => text.split(/`([^`]+)`/).map((part, i) => (i % 2 ? <code key={i} className="rounded-md bg-panel-soft px-1 font-mono text-[0.9em]">{part}</code> : part));

export function PropsTable({ name, rows, kind = "prop" }: { name: string; rows: readonly PropRow[]; kind?: "prop" | "field" }) {
  return (
    <Table
      caption={kind === "prop" ? `Props of ${name}` : `Fields of ${name}`}
      captionHidden
      rows={rows}
      rowKey={(row) => row.name}
      columns={[
        {
          key: "name",
          title: kind === "prop" ? "Prop" : "Field",
          cell: (row) => (
            <span className="flex items-center gap-x-2 gap-y-1 max-sm:flex-wrap">
              <code className="font-mono text-[0.9375rem]">{row.name}</code>
              {row.required && <Tag className="min-h-7 px-2.5 text-[0.875rem]">required</Tag>}
            </span>
          ),
        },
        {
          key: "text",
          title: "What it does",
          cell: (row) => (
            <span className="block min-w-60">
              <Words text={row.text} />
              {row.default && <span className="mt-0.5 block text-note text-ink-soft">Without it: <code className="font-mono text-[0.9375rem]">{row.default}</code></span>}
            </span>
          ),
        },
        { key: "type", title: "Type", cell: (row) => <span className="block max-w-64 min-w-32"><Type text={row.type} /></span> },
      ]}
    />
  );
}
