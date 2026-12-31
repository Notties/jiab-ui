"use client";
import { useMemo, useState, type ReactNode } from "react";
import { ChickColorIcon, KeyColorIcon, LinkColorIcon } from "../color-icons";
import { cn } from "../lib/cn";
import { langOf } from "../lib/lang";
import { useSound } from "../lib/sound";
import { planTables, pointsTo, SHEET } from "../lib/tables";
import { BoardFrame, boardLabels, em, RoadLayer, useBoard, useTight } from "./board";

const defaultLabels = {
  ...boardLabels,
  key: "Key",
  many: "many",
  one: "1",
  pointsTo: (table: string) => `Points to ${table}`,
  maybe: "Can be empty",
};

export interface DataField {
  /** Its real name, such as email. */
  name: string;
  /** What is in it, such as text or number. */
  type?: string;
  /** Every row has its own value here. */
  key?: boolean;
  /** The table and field it points to, such as `users.id`. This draws the road. */
  to?: string;
  /** It can be empty. */
  maybe?: boolean;
}

export interface DataTable {
  /** Fields call it by this. */
  id: string;
  /** Its real name, such as orders. */
  name: string;
  /** Its picture. */
  icon?: ReactNode;
  /** One or two sentences about it. */
  text?: ReactNode;
  /** What is in every row. */
  fields: readonly DataField[];
  /** Column and row, counted from 0. Left out, it finds its own place. */
  at?: readonly [column: number, row: number];
}

export interface DataTablesProps {
  /** What is kept here, such as “What the shop remembers”. */
  label: string;
  /** One or two sentences, before a table is picked. */
  children?: ReactNode;
  /** The tables, with their fields. */
  tables: readonly DataTable[];
  /** What the board is made of. */
  board?: "dots" | "plain";
  /** Who explains it. By default a chick. `null` for nobody. */
  guide?: ReactNode;
  /** Called with the id of the table that was picked, or nothing. */
  onPick?: (id: string | undefined) => void;
  /** Every word it says, to translate it. */
  labels?: Partial<typeof defaultLabels>;
  /** A soft sound when a table is picked. */
  sound?: boolean;
  className?: string;
}

/** The tables of a database, and how they belong together. Pick one to see what it is tied to. */
export function DataTables({ label, children, tables, board: look = "dots", guide = <ChickColorIcon look="sticker" />, onPick, labels, sound = true, className }: DataTablesProps) {
  const words = { ...defaultLabels, ...labels };
  const play = useSound();
  const board = useBoard();
  const plan = useMemo(() => planTables(tables), [tables]);
  const [tight] = useTight(board.scroller, [plan.width]);
  const [picked, setPicked] = useState<string>();
  const tied = (join: (typeof plan.joins)[number]) => join.from === picked || join.to === picked;
  const nameOf = (id: string) => tables.find((table) => table.id === id)?.name ?? id;
  // the ones that belong to the picked table lie on top
  const joins = plan.joins.map((join, i) => ({ ...join, i, on: tied(join) })).sort((a, b) => Number(a.on) - Number(b.on));
  const lit = new Set(joins.filter((join) => join.on).flatMap(({ from, to, rows }) => [`${from} ${rows[0]}`, `${to} ${rows[1]}`]));

  const pick = (id: string) => {
    const next = picked === id ? undefined : id;
    setPicked(next);
    onPick?.(next);
    if (next) board.reveal([next]);
    if (sound) play(next ? "pick" : "off");
  };
  return (
    <BoardFrame
      name="data-tables"
      label={label}
      scroller={board.scroller}
      canvas={board.canvas}
      look={look}
      size={plan}
      tight={tight}
      words={words}
      sound={sound}
      busy={tables.length > 0}
      guide={guide}
      notes={[{ key: "start", title: label, text: children }, ...tables.map(({ id, name, text }) => ({ key: `table ${id}`, title: name, text }))]}
      shown={picked === undefined ? "start" : `table ${picked}`}
      className={className}
      legend={
        <>
          <span className="flex items-center gap-1.5"><KeyColorIcon aria-hidden="true" className="size-6" /><span lang={langOf(words.key)}>{words.key}</span></span>
          {tables.some((table) => table.fields.some((field) => field.maybe)) && <span className="flex items-center gap-1.5"><b aria-hidden="true" className="text-ink">?</b><span lang={langOf(words.maybe)}>{words.maybe}</span></span>}
        </>
      }
    >
      <RoadLayer width={plan.width} height={plan.height}>
        {joins.map(({ i, on, path }) => (
          <g key={i}>
            <path d={path} className="stroke-dark" strokeWidth="13" strokeLinecap="butt" />
            <path d={path} className={cn("moving:transition-colors moving:duration-200", on ? "stroke-coin" : "stroke-edge")} strokeWidth="6" strokeLinecap="butt" />
          </g>
        ))}
      </RoadLayer>
      {joins.map(({ i, on, many, one }) => [{ at: many, word: words.many }, { at: one, word: words.one }].map(({ at: [x, y], word }) => (
        <span key={`${i} ${word}`} aria-hidden="true" lang={langOf(word)} className={cn("absolute min-w-[1.7em] -translate-1/2 rounded-full border-2 border-edge px-[0.4em] text-center leading-[1.35] font-bold whitespace-nowrap ring-2 ring-dark", on ? "bg-coin text-on-tone" : "bg-paper text-ink")} style={{ left: em(x), top: em(y) }}>{word}</span>
      )))}
      <ul>
        {tables.map(({ id, name, icon, fields }) => {
          const box = plan.sheets.get(id)!;
          const chosen = picked === id;
          return (
            <li key={id} data-part={id} className={cn("springy-holder absolute flex flex-col rounded-[1.5em]", chosen ? "picked bg-yours forced-colors:border-3 forced-colors:border-[Highlight]" : "key bg-panel")} style={{ left: em(box.x), top: em(box.y), width: em(box.width), height: em(box.height) }}>
              {/* the whole table can be pressed: the button reaches over all of it */}
              <button type="button" data-press="" aria-pressed={chosen} onClick={() => pick(id)} className="key-area flex flex-none cursor-pointer items-center gap-[0.5em] rounded-[1.5em] px-[0.8em] text-left select-none focus-visible:focus-ring" style={{ height: em(SHEET.head - 3) }}>
                {icon && <span data-picture="" aria-hidden="true" className="block size-[2.2em] flex-none [&>*]:size-full">{icon}</span>}
                <b lang={langOf(name)} className="truncate text-[1.125em] leading-tight">{name}</b>
              </button>
              <ul className="mx-[0.3em] flex-none overflow-hidden rounded-[1em] bg-paper" >
                {fields.map((field, row) => (
                  <li key={field.name} className={cn("flex items-center gap-[0.4em] px-[0.5em] leading-none", row > 0 && "border-t-2 border-panel-soft", lit.has(`${id} ${row}`) && "bg-coin text-on-tone")} style={{ height: em(SHEET.row) }}>
                    <span aria-hidden="true" className="block size-[1.4em] flex-none [&>svg]:size-full">{field.key ? <KeyColorIcon /> : field.to ? <LinkColorIcon /> : null}</span>
                    <span className="truncate py-[0.2em] font-bold">{field.name}{field.maybe && <span aria-hidden="true">?</span>}</span>
                    {field.type && <span className={cn("ml-auto flex-none py-[0.2em]", !lit.has(`${id} ${row}`) && "text-ink-soft")}>{field.type}</span>}
                    <span className="sr-only">{[field.key && words.key, field.maybe && words.maybe, field.to && words.pointsTo(nameOf(pointsTo(field.to)[0]))].filter(Boolean).map((word) => `, ${word}`).join("")}</span>
                  </li>
                ))}
              </ul>
            </li>
          );
        })}
      </ul>
    </BoardFrame>
  );
}
